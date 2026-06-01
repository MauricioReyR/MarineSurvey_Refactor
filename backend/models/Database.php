<?php
// models/Database.php
// Clase base singleton para la conexión PDO a MySQL.
// Todos los modelos deben extender esta clase para reutilizar la conexión.

class Database
{
    private static ?PDO $sharedPdo = null;

    protected PDO $pdo;

    public function __construct()
    {
        if (self::$sharedPdo === null) {
            require_once __DIR__ . '/../configurations.php';
            $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
            self::$sharedPdo = new \PDO($dsn, DB_USER, DB_PASSWORD, [
                \PDO::ATTR_ERRMODE            => \PDO::ERRMODE_EXCEPTION,
                \PDO::ATTR_DEFAULT_FETCH_MODE => \PDO::FETCH_ASSOC,
                \PDO::ATTR_PERSISTENT         => true,
            ]);
        }
        $this->pdo = self::$sharedPdo;
    }
}
