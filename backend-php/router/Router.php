<?php
namespace Router;

use App\Controllers\MascotasController;

class Router {
    private static $routes = [
        "GET" => [
            "mascotas/listar" => [MascotasController::class, "get_all", 1], 
            "mascotas/detalle" => [MascotasController::class, "get_one", 1]
        ],
        "POST" => [
            "mascotas/crear" => [MascotasController::class, "create", 1]
        ],
        "PUT" => [
            "mascotas/actualizar" => [MascotasController::class, "update", 1]
        ],
        "DELETE" => [
            "mascotas/eliminar" => [MascotasController::class, "delete", 1]
        ]
    ];
    
    public static function handle(String $method, String $uri, array $HEADERS) {
        try {
            if (!isset(self::$routes[$method][$uri])) {
                echo json_encode(["error" => true, "msg" => "Ruta no encontrada: " . $uri]);
                return;
            }

            $callback = self::$routes[$method][$uri];
            $controllerClass = $callback[0];
            $methodName = $callback[1];
            $controllerInstance = new $controllerClass();
            $requestData = self::getRequestData($method);
            
            call_user_func([$controllerInstance, $methodName], $requestData);

        } catch(\Throwable $th) {
            echo json_encode([
                "error"=> true,
                "msg"=> $th->getMessage()
            ]);
        }
    }

    private static function getRequestData(string $REQUEST_METHOD){
        if($REQUEST_METHOD === 'GET'){
            return (object)$_GET;
        } else {
            $input = file_get_contents("php://input");
            return json_decode($input);
        }
    }
}