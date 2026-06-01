<?php
// models/FeedbackModel.php
// Funciones para interactuar con la tabla feedback

require_once __DIR__ . '/Database.php';

class FeedbackModel extends Database
{
    public function createFeedback($data)
    {
        $recommend = ($data['recommend']) ? 1 : 0;
        $sql = "INSERT INTO feedback (name, email, service, rating, feedback, recommend) VALUES (?, ?, ?, ?, ?, ?)";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([
            $data['name'],
            $data['email'],
            $data['service'],
            $data['rating'],
            $data['feedback'],
            $recommend
        ]);
        return $this->pdo->lastInsertId();
    }

    public function getFeedbacks()
    {
        $sql = "SELECT * FROM feedback ORDER BY created_at DESC";
        $stmt = $this->pdo->query($sql);
        return $stmt->fetchAll();
    }
}
