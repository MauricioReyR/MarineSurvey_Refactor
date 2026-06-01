<?php
// controllers/FeedbackController.php
// Lógica para feedback y administración de feedback en PHP

use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\PHPMailer;

require_once __DIR__ . '/../models/FeedbackModel.php';
require_once __DIR__ . '/../utils/Sanitizer.php';
require_once __DIR__ . '/../services/MailerService.php';

class FeedbackController
{
    private FeedbackModel $feedbackModel;
    private PHPMailer $mailer;

    public function __construct()
    {
        $this->feedbackModel = new FeedbackModel();
        $this->mailer = MailerService::create();
    }
    // Validación y sanitización de datos
    private function validateFeedback(array $data): array
    {
        // Obtener idioma desde el request o usar 'es' por defecto
        $language = $data['language'] ?? 'es';
        
        $errors = [];
        $result = [];
        
        // Nombre
        if (isset($data['name']) && trim($data['name']) !== '') {
            $name = Sanitizer::sanitizeText($data['name'], 100);
            if (strlen($name) < 2) {
                $errors['name'] = $language === 'en' ? 'Name must be at least 2 characters long.' : 'El nombre debe tener al menos 2 caracteres.';
            } elseif (strlen($name) > 100) {
                $errors['name'] = $language === 'en' ? 'Name cannot exceed 100 characters.' : 'El nombre no puede exceder 100 caracteres.';
            }
            $result['name'] = $name;
        } else {
            $result['name'] = null;
        }
        
        // Email
        if (isset($data['email']) && trim($data['email']) !== '') {
            $email = Sanitizer::sanitizeEmail($data['email']);
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $errors['email'] = $language === 'en' ? 'Please enter a valid email address.' : 'Por favor ingresa un email válido.';
            }
            $result['email'] = $email;
        } else {
            $result['email'] = null;
        }
        
        // Servicio
        if (isset($data['service']) && trim($data['service']) !== '') {
            $service = Sanitizer::sanitizeText($data['service'], 100);
            if (strlen($service) > 100) {
                $errors['service'] = $language === 'en' ? 'Service name is too long.' : 'El nombre del servicio es demasiado largo.';
            }
            $result['service'] = $service;
        } else {
            $result['service'] = null;
        }
        
        // Calificación
        if (isset($data['rating']) && $data['rating'] !== '' && $data['rating'] !== null) {
            $rating = (int)$data['rating'];
            if ($rating < 1 || $rating > 5) {
                $errors['rating'] = $language === 'en' ? 'Rating must be between 1 and 5 stars.' : 'La calificación debe ser entre 1 y 5 estrellas.';
            }
            $result['rating'] = $rating;
        } else {
            $result['rating'] = null;
        }
        
        // Feedback
        if (isset($data['feedback']) && trim($data['feedback']) !== '') {
            $feedback = Sanitizer::sanitizeText($data['feedback'], 500);
            if (strlen($feedback) < 5) {
                $errors['feedback'] = $language === 'en' ? 'Feedback must be at least 5 characters long.' : 'El comentario debe tener al menos 5 caracteres.';
            } elseif (strlen($feedback) > 500) {
                $errors['feedback'] = $language === 'en' ? 'Feedback cannot exceed 500 characters.' : 'El comentario no puede exceder 500 caracteres.';
            }
            $result['feedback'] = $feedback;
        } else {
            $errors['feedback'] = $language === 'en' ? 'Feedback is required.' : 'El comentario es obligatorio.';
        }
        
        // Recomendar
        if (isset($data['recommend'])) {
            $recommend = $data['recommend'];
            if (is_string($recommend)) {
                $recommend = strtolower($recommend) === 'true' || $recommend === 'on';
            } else {
                $recommend = (bool)$recommend;
            }
            $result['recommend'] = $recommend;
        } else {
            $result['recommend'] = false;
        }
        
        return [$errors, $result];
    }

    public function handleFeedback(array $request): array
    {
        // Obtener idioma desde el request o usar 'es' por defecto
        $language = $request['language'] ?? 'es';
        
        $data = $request;
        list($errors, $value) = $this->validateFeedback($data);
        if (!empty($errors)) {
            return ['status' => 400, 'error' => reset($errors), 'type' => 'validation'];
        }
        
        $name = $value['name'];
        $email = $value['email'];
        $service = $value['service'];
        $rating = $value['rating'];
        $feedback = $value['feedback'];
        $recommend = $value['recommend'];
        
        try {
            // Guardar feedback usando el modelo instanciado
            $insertId = $this->feedbackModel->createFeedback([
                'name' => $name,
                'email' => $email,
                'service' => $service,
                'rating' => $rating,
                'feedback' => $feedback,
                'recommend' => $recommend
            ]);

            // Preparar datos para email
            $emailData = [
                'name' => $name ? Sanitizer::sanitizeHtml($name) : 'Anónimo',
                'email' => $email ?: 'No proporcionado',
                'service' => $service ? Sanitizer::sanitizeHtml($service) : 'No especificado',
                'rating' => $rating ?: 'No calificado',
                'feedback' => Sanitizer::sanitizeHtml($feedback),
                'recommend' => $recommend
            ];

            // Preparar correo
            $containerStyle = "font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;";
            $boxStyle = "background-color: #f8f9fa; padding: 20px; border-radius: 10px;";
            $messageStyle = "background-color: white; padding: 15px; border-left: 4px solid #40e0d0; margin-top: 10px;";
            $footerStyle = "margin-top: 20px; color: #6c757d; font-size: 12px;";
            $ratingStars = $emailData['rating'] !== 'No calificado' ? str_repeat('⭐', (int)$emailData['rating']) : 'No calificado';
            $subject = "Nuevo Feedback Recibido" . ($rating ? " - {$rating}/5 estrellas" : '');
            
            $html = "<div style='$containerStyle'>"
                . "<h2 style='color: #1e3a5f;'>Nuevo Feedback</h2>"
                . "<div style='$boxStyle'>"
                . "<p><strong>Nombre:</strong> {$emailData['name']}</p>"
                . "<p><strong>Email:</strong> {$emailData['email']}</p>"
                . "<p><strong>Servicio:</strong> {$emailData['service']}</p>"
                . "<p><strong>Calificación:</strong> $ratingStars</p>"
                . "<p><strong>¿Recomendaría nuestros servicios?:</strong> " . ($emailData['recommend'] ? '✅ Sí' : '❌ No') . "</p>"
                . "<p><strong>Comentarios:</strong></p>"
                . "<div style='$messageStyle'>" . nl2br($emailData['feedback']) . "</div>"
                . "<p style='$footerStyle'>Recibido el: " . date('d/m/Y H:i:s') . "</p>"
                . "</div></div>";
                
            $text = "Nuevo feedback recibido:\n\nNombre: {$emailData['name']}\nEmail: {$emailData['email']}\nServicio: {$emailData['service']}\nCalificación: {$emailData['rating']}/5\nRecomendaría: " . ($emailData['recommend'] ? 'Sí' : 'No') . "\n\nComentarios:\n{$feedback}\n\nRecibido el: " . date('d/m/Y H:i:s');
            
            // Enviar correo usando PHPMailer
            try {
                $this->mailer->clearAddresses();
                $this->mailer->addAddress('info@jsmarinesurvey.org');
                if ($email) {
                    $this->mailer->addCC($email);
                }
                $this->mailer->Subject = $subject;
                $this->mailer->Body = $html;
                $this->mailer->AltBody = $text;
                $this->mailer->isHTML(true);
                $this->mailer->send();
                
                return ['status' => 200, 'message' => 'Gracias por tu feedback', 'id' => $insertId, 'emailSent' => true];
            } catch (Exception $e) {
                // Si falla el email, aún devolvemos éxito porque el feedback se guardó
                return ['status' => 200, 'message' => 'Gracias por tu feedback', 'id' => $insertId, 'emailSent' => false];
            }
        } catch (Exception $e) {
            return ['status' => 500, 'error' => 'Error al guardar el feedback o enviar el correo'];
        }
    }

    public function getFeedbacks(): array
    {
        try {
            $rows = $this->feedbackModel->getFeedbacks();
            return ['status' => 200, 'data' => $rows];
        } catch (Exception $e) {
            return ['status' => 500, 'error' => 'Error al obtener feedback'];
        }
    }

    public function sendFeedbackEmailFromFile(): array
    {
        return ['status' => 501, 'error' => 'No implementado en FeedbackController. Usa ContactController.'];
    }
}
