<?php
namespace Config\database;

use Exception;
use Throwable;
use PDO;
use Config\database\Connection;

class Methods {
    public static function save(Object $obj) {
        $array = [];
        try {
            $db = Connection::connection();
            $stmt = $db->prepare($obj->query); 
            if (!$stmt->execute($obj->params)) {
                 throw new Exception("Falló la ejecución de la consulta.");
            }

            $array = ["error" => false, "msg" => "Operación exitosa"];
            $db = null;
        } catch (Throwable $th) {
            $array = [
                "error" => true, 
                "msg" => $th->getMessage() 
            ];
        }
        return $array;
    }
}