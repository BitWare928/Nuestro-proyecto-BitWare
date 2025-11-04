<?php

require_once 'database.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Manejar preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    // Verificar método HTTP
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        jsonResponse(false, "Método no permitido");
    }

    // Obtener datos POST
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    // Validar datos recibidos
    if (!$data) {
        http_response_code(400);
        jsonResponse(false, "Datos JSON inválidos");
    }

    // Validar campos requeridos
    $required = ['usuario', 'cedula', 'email', 'clave', 'proveedor', 'localidad'];
    foreach ($required as $field) {
        if (!isset($data[$field]) || empty($data[$field])) {
            http_response_code(400);
            jsonResponse(false, "El campo $field es requerido");
        }
    }

    // Crear instancia de base de datos
    $db = new Database();

    // Insertar datos
    if ($db->insertUsuario($data)) {
    jsonResponse(true, "Usuario registrado correctamente");
}

} catch (Exception $e) {
    http_response_code(500);
    jsonResponse(false, "Error en el servidor: " . $e->getMessage());
} finally {
    if (isset($db)) {
        $db->closeConnection();
    }
}
