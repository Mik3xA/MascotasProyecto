<?php
namespace App\Controllers;

use Config\database\Methods;
use Config\utils\Utils;
use Config\database\Connection; 
use PDO;

class MascotasController {
    public function get_all($params) {
        try {
            $db = Connection::connection();
            $sql = "SELECT * FROM mascotas";
            $stmt = $db->query($sql);
            $resultado = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            echo json_encode(["error" => false, "data" => $resultado]);
        } catch (\Throwable $th) {
            echo json_encode(["error" => true, "msg" => $th->getMessage()]);
        }
    }
    public function get_one($params) {
        if(!isset($params->id)) { 
            echo json_encode(["error"=>true, "msg"=>"Falta el ID"]); 
            return; 
        }

        try {
            $db = Connection::connection();
            $stmt = $db->prepare("SELECT * FROM mascotas WHERE id = ?");
            $stmt->execute([$params->id]);
            $item = $stmt->fetch(PDO::FETCH_ASSOC);

            echo json_encode(["error" => false, "data" => $item]);
        } catch (\Throwable $th) {
            echo json_encode(["error" => true, "msg" => $th->getMessage()]);
        }
    }
    public function create($data) {
        $uuid = Utils::uuid();
        $fecha = date('Y-m-d H:i:s');
        $obj = new \stdClass();
        $obj->query = "INSERT INTO mascotas (id, nombre, especie, raza, edad_anos, peso_kg, color, propietario, telefono_contacto, usuario_registro, fecha_creacion, fecha_actualizacion) 
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        $obj->params = [
            $uuid,
            $data->nombre,
            $data->especie,
            $data->raza,
            $data->edad_anos ?? 0,
            $data->peso_kg ?? 0.0,
            $data->color,
            $data->propietario,
            $data->telefono_contacto,
            $data->usuario_registro ?? 'usuario_prueba_id', 
            $fecha,
            $fecha
        ];

        $res = Methods::save($obj);
        echo json_encode($res);
    }
    public function update($data) {
        if(!isset($data->id)) { echo json_encode(["error"=>true, "msg"=>"Falta ID"]); return; }
        
        $fecha = date('Y-m-d H:i:s');
        
        $obj = new \stdClass();
        $obj->query = "UPDATE mascotas SET nombre=?, especie=?, raza=?, edad_anos=?, peso_kg=?, color=?, propietario=?, telefono_contacto=?, fecha_actualizacion=? WHERE id=?";
        
        $obj->params = [
            $data->nombre,
            $data->especie,
            $data->raza,
            $data->edad_anos,
            $data->peso_kg,
            $data->color,
            $data->propietario,
            $data->telefono_contacto,
            $fecha,
            $data->id
        ];

        $res = Methods::save($obj);
        echo json_encode($res);
    }
    public function delete($data) {
        if(!isset($data->id)) { echo json_encode(["error"=>true, "msg"=>"Falta ID"]); return; }

        $obj = new \stdClass();
        $obj->query = "DELETE FROM mascotas WHERE id = ?";
        $obj->params = [$data->id];

        $res = Methods::save($obj);
        echo json_encode($res);
    }
}