<?php
// models/ContactModel.php
// Funciones para interactuar con la tabla contacts

require_once __DIR__ . '/Database.php';

class ContactModel extends Database
{
    public function createContact($data)
    {
        $sql = "INSERT INTO contacts (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([
            $data['name'],
            $data['email'],
            $data['phone'],
            $data['subject'],
            $data['message']
        ]);
        return $this->pdo->lastInsertId();
    }

    public function getContacts()
    {
        $sql = "SELECT * FROM contacts ORDER BY created_at DESC";
        $stmt = $this->pdo->query($sql);
        return $stmt->fetchAll();
    }
}
