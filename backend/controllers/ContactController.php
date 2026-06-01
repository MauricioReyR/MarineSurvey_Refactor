<?php
// backend/controllers/ContactController.php
// Lógica para contacto, administración y correo en PHP

use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\PHPMailer;

require_once __DIR__ . '/../models/ContactModel.php';
require_once __DIR__ . '/../models/FeedbackModel.php';
require_once __DIR__ . '/../utils/Sanitizer.php';
require_once __DIR__ . '/../services/MailerService.php';

class ContactController
{
    private ContactModel $contactModel;
    private FeedbackModel $feedbackModel;
    private PHPMailer $mailer;

    public function __construct()
    {
        $this->contactModel = new ContactModel();
        $this->feedbackModel = new FeedbackModel();
        $this->mailer = MailerService::create();
    }

    public function handleContact(array $request): array
    {
        // Obtener idioma desde el request o usar 'es' por defecto
        $language = $request['language'] ?? 'es';
        
        // Validación básica
        $errors = [];
        $name = Sanitizer::sanitizeText($request['name'] ?? '', 100);
        $email = Sanitizer::sanitizeEmail($request['email'] ?? '');
        $phone = Sanitizer::sanitizePhone($request['phone'] ?? '');
        $subject = Sanitizer::sanitizeText($request['subject'] ?? '', 200);
        $message = Sanitizer::sanitizeText($request['message'] ?? '', 500);
        
        // Validaciones con mensajes multiidioma
        if (strlen($name) < 2) {
            $errors[] = $language === 'en' ? 'Name must be at least 2 characters long.' : 'El nombre debe tener al menos 2 caracteres.';
        }
        if (strlen($name) > 100) {
            $errors[] = $language === 'en' ? 'Name cannot exceed 100 characters.' : 'El nombre no puede exceder 100 caracteres.';
        }
        if (!$email) {
            $errors[] = $language === 'en' ? 'Please enter a valid email address.' : 'Por favor ingresa un email válido.';
        }
        if ($phone && !Sanitizer::validatePhone($phone, $language)) {
            $errors[] = Sanitizer::getPhoneValidationError($language);
        }
        if (strlen($subject) < 5) {
            $errors[] = $language === 'en' ? 'Subject must be at least 5 characters long.' : 'El asunto debe tener al menos 5 caracteres.';
        }
        if (strlen($subject) > 200) {
            $errors[] = $language === 'en' ? 'Subject cannot exceed 200 characters.' : 'El asunto no puede exceder 200 caracteres.';
        }
        if (strlen($message) < 5) {
            $errors[] = $language === 'en' ? 'Message must be at least 5 characters long.' : 'El mensaje debe tener al menos 5 caracteres.';
        }
        if (strlen($message) > 500) {
            $errors[] = $language === 'en' ? 'Message cannot exceed 500 characters.' : 'El mensaje no puede exceder 500 caracteres.';
        }
        
        if ($errors) return ['status' => 400, 'error' => $errors[0], 'type' => 'validation'];

        // Guardar contacto
        $insertId = $this->contactModel->createContact([
            'name' => $name,
            'email' => $email,
            'phone' => $phone,
            'subject' => $subject,
            'message' => $message
        ]);

        // Preparar correo
        $containerStyle = "font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;";
        $boxStyle = "background-color: #f8f9fa; padding: 20px; border-radius: 10px;";
        $messageStyle = "background-color: white; padding: 15px; border-left: 4px solid #40e0d0; margin-top: 10px;";
        $footerStyle = "margin-top: 20px; color: #6c757d; font-size: 12px;";
        $html = "<div style='$containerStyle'><h2 style='color: #1e3a5f;'>Nuevo Mensaje de Contacto</h2><div style='$boxStyle'><p><strong>Nombre:</strong> " . Sanitizer::sanitizeHtml($name) . "</p><p><strong>Email:</strong> $email</p><p><strong>Teléfono:</strong> " . ($phone ?: 'No proporcionado') . "</p><p><strong>Asunto:</strong> " . Sanitizer::sanitizeHtml($subject) . "</p><p><strong>Mensaje:</strong></p><div style='$messageStyle'>" . nl2br(Sanitizer::sanitizeHtml($message)) . "</div><p style='$footerStyle'>Recibido el: " . date('d/m/Y H:i:s') . "</p></div></div>";
        $text = "Nuevo mensaje de contacto:\n\nNombre: $name\nEmail: $email\nTeléfono: " . ($phone ?: 'No proporcionado') . "\nAsunto: $subject\n\nMensaje:\n$message\n\nRecibido el: " . date('d/m/Y H:i:s');
        try {
            $this->mailer->clearAddresses();
            $this->mailer->addAddress('info@jsmarinesurvey.org');
            $this->mailer->addCC($email);
            $this->mailer->Subject = "Nuevo mensaje de contacto: $subject";
            $this->mailer->Body = $html;
            $this->mailer->AltBody = $text;
            $this->mailer->isHTML(true);
            $this->mailer->send();
            return ['status' => 200, 'message' => 'Mensaje enviado y guardado exitosamente', 'id' => $insertId, 'emailSent' => true];
        } catch (Exception $e) {
            return ['status' => 500, 'error' => 'Error al guardar el mensaje o enviar el correo'];
        }
    }

    public function getContacts(): array
    {
        try {
            $rows = $this->contactModel->getContacts();
            return ['status' => 200, 'data' => $rows];
        } catch (Exception $e) {
            return ['status' => 500, 'error' => 'Error al obtener mensajes'];
        }
    }

    public function sendJsonEmail(): array
    {
        try {
            $contacts = $this->contactModel->getContacts();
            $feedbacks = $this->feedbackModel->getFeedbacks();
            $tempDir = __DIR__ . '/../temp';
            if (!is_dir($tempDir)) mkdir($tempDir, 0777, true);
            $contactsFile = $tempDir . '/contacts.json';
            $feedbacksFile = $tempDir . '/feedbacks.json';
            file_put_contents($contactsFile, json_encode($contacts, JSON_PRETTY_PRINT));
            file_put_contents($feedbacksFile, json_encode($feedbacks, JSON_PRETTY_PRINT));
            $this->mailer->clearAddresses();
            $this->mailer->addAddress('info@jsmarinesurvey.org');
            $this->mailer->Subject = 'Datos de la base de datos MySQL - JS Marine Survey';
            $this->mailer->Body = "<h2>Exportación de Datos - JS Marine Survey</h2><p>Se adjuntan los archivos JSON con todos los datos exportados desde la base de datos MySQL.</p><ul><li><strong>contacts.json:</strong> " . count($contacts) . " registros de contacto</li><li><strong>feedbacks.json:</strong> " . count($feedbacks) . " registros de feedback</li></ul><p><em>Generado el: " . date('d/m/Y H:i:s') . "</em></p>";
            $this->mailer->AltBody = 'Adjunto los archivos JSON con los datos exportados desde MySQL.';
            $this->mailer->isHTML(true);
            $this->mailer->addAttachment($contactsFile);
            $this->mailer->addAttachment($feedbacksFile);
            $this->mailer->send();
            unlink($contactsFile);
            unlink($feedbacksFile);
            return ['status' => 200, 'message' => 'Correo enviado con los archivos JSON adjuntos.', 'totalContacts' => count($contacts), 'totalFeedbacks' => count($feedbacks)];
        } catch (Exception $e) {
            return ['status' => 500, 'error' => 'Error al enviar el correo.'];
        }
    }

    public function testEmail(string $host): array
    {
        try {
            $this->mailer->clearAddresses();
            $this->mailer->addAddress('info@jsmarinesurvey.org');
            $this->mailer->Subject = 'Prueba de configuración - JS Marine Survey';
            $this->mailer->Body = "<h2>✅ Prueba de Email</h2><p>Si recibes este correo, la configuración de PHPMailer está funcionando correctamente.</p><p><strong>Servidor:</strong> $host</p><p><strong>Fecha:</strong> " . date('d/m/Y H:i:s') . "</p>";
            $this->mailer->AltBody = 'Este es un correo de prueba para verificar que la configuración de PHPMailer funciona correctamente.';
            $this->mailer->isHTML(true);
            $this->mailer->send();
            return ['status' => 200, 'message' => 'Correo de prueba enviado exitosamente', 'timestamp' => date('c')];
        } catch (Exception $e) {
            return ['status' => 500, 'error' => 'Error enviando correo de prueba'];
        }
    }

    public function sendFeedbackEmailFromFile(): array
    {
        $filePath = __DIR__ . '/../feedback_5.json';
        if (!file_exists($filePath)) {
            return ['status' => 404, 'error' => 'Archivo no encontrado'];
        }
        $data = file_get_contents($filePath);
        $jsonData = json_decode($data, true);
        if (!$jsonData) {
            return ['status' => 500, 'error' => 'Error al parsear el archivo JSON'];
        }
        try {
            $this->mailer->clearAddresses();
            $this->mailer->addAddress($jsonData['email']);
            $this->mailer->Subject = 'Gracias por tu feedback';
            $this->mailer->Body = $jsonData['feedback'];
            $this->mailer->isHTML(false);
            $this->mailer->send();
            unlink($filePath);
            return ['status' => 200, 'message' => 'Correo enviado y archivo eliminado.'];
        } catch (Exception $e) {
            return ['status' => 500, 'error' => 'Error enviando correo'];
        }
    }
}
