<?php
// services/MailerService.php
// Servicio centralizado para crear y configurar instancias de PHPMailer

use PHPMailer\PHPMailer\PHPMailer;

require_once __DIR__ . '/../configurations.php';
require_once __DIR__ . '/../vendor/autoload.php';

class MailerService
{
    /**
     * Crea una instancia de PHPMailer configurada con las credenciales SMTP.
     */
    public static function create(): PHPMailer
    {
        $mailer = new PHPMailer(true);
        $mailer->isSMTP();
        $mailer->Host       = EMAIL_HOST;
        $mailer->SMTPAuth   = true;
        $mailer->Username   = EMAIL_USER;
        $mailer->Password   = EMAIL_PASS;
        $mailer->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mailer->Port       = EMAIL_PORT;
        $mailer->setFrom(EMAIL_USER, 'JS Marine Survey');

        return $mailer;
    }
}
