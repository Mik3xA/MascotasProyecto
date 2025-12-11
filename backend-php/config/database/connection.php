<?php
namespace Config\database;

use PDO;
use PDOException;

class Connection {
    // Estos datos deben coincidir con tu docker-compose.yml
    private static $host = "db-postgres"; 
    private static $db_name = "db_veterinaria"; 
    private static $user_name = "postgres";
    private static $password = "123456789";
    private static $port = "5432";
    
    public static function connection(){
        try {
            $conn = new PDO(
                "pgsql:host=".self::$host.";port=".self::$port.";dbname=".self::$db_name,
                self::$user_name,
                self::$password
            );
            $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            return $conn;
        } catch(PDOException $e) {
            die(json_encode([
                "error" => true, 
                "msg" => "Error de conexión: " . $e->getMessage() . " (Revisa si la extensión pdo_pgsql está activada en tu php.ini)"
            ]));
        }
    }
}