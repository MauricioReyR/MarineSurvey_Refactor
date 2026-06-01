<?php
class Sanitizer {
    public static function sanitizeHtml($input) {
        if (!$input || !is_string($input)) return '';
        // Elimina todas las etiquetas HTML
        return strip_tags($input);
    }

    public static function sanitizeEmail($email) {
        if (!$email) return null;
        $cleaned = strtolower(trim((string)$email));
        return filter_var($cleaned, FILTER_VALIDATE_EMAIL) ? filter_var($cleaned, FILTER_SANITIZE_EMAIL) : null;
    }

    public static function sanitizeText($text, $maxLength = 2000) {
        if (!$text) return '';
        $text = trim((string)$text);
        $text = substr($text, 0, $maxLength);
        return htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    public static function sanitizePhone($phone) {
        if (!$phone) return null;
        $cleaned = preg_replace('/[^0-9+\-\s()]/', '', (string)$phone);
        return substr($cleaned, 0, 25);
    }
    
    public static function validatePhone($phone, $language = 'es') {
        if (!$phone || trim($phone) === '') {
            return true; // Phone is optional
        }
        
        $phone = trim($phone);
        
        // Remove all non-digit characters except + for validation
        $digitsOnly = preg_replace('/[^0-9+]/', '', $phone);
        
        // Panama national format: 1234-5678 or 61234567 (8 digits)
        if (preg_match('/^[0-9]{8}$/', $digitsOnly)) {
            return true;
        }
        
        // Panama international format: +507 1234-5678 or +5071234567
        if (preg_match('/^\+507[0-9]{8}$/', $digitsOnly)) {
            return true;
        }
        
        // International format: + followed by 7-15 digits
        if (preg_match('/^\+[1-9][0-9]{6,14}$/', $digitsOnly)) {
            return true;
        }
        
        // US/Canada format: +1 followed by 10 digits
        if (preg_match('/^\+1[0-9]{10}$/', $digitsOnly)) {
            return true;
        }
        
        return false;
    }
    
    public static function getPhoneValidationError($language = 'es') {
        if ($language === 'en') {
            return 'Please enter a valid phone number.';
        } else {
            return 'Por favor ingresa un número telefónico válido.';
        }
    }
}

