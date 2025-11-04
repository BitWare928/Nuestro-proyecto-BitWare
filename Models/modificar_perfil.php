<?php
require_once 'database.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        jsonResponse(false, "Método no permitido");
    }

    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    if (!$data) {
        http_response_code(400);
        jsonResponse(false, "Datos JSON inválidos");
    }

    $required = ['usuario', 'email', 'cedula', 'claveActual', 'emailActual'];
    foreach ($required as $field) {
        if (!isset($data[$field]) || empty($data[$field])) {
            http_response_code(400);
            jsonResponse(false, "El campo $field es requerido");
        }
    }

    $db = new Database();
    $conn = $db->getConnection();

    // Verificar contraseña actual
    $stmt = $conn->prepare("SELECT clave FROM usuarios WHERE email = ?");
    $stmt->bind_param("s", $data['emailActual']);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        jsonResponse(false, "Usuario no encontrado");
    }

    $usuario = $result->fetch_assoc();

    if ($data['claveActual'] !== $usuario['clave']) {
        jsonResponse(false, "Contraseña actual incorrecta");
    }

    // Actualizar datos
    if (!empty($data['nuevaClave'])) {
        $stmt = $conn->prepare("UPDATE usuarios SET usuario = ?, email = ?, cedula = ?, clave = ? WHERE email = ?");
        $stmt->bind_param("sssss", $data['usuario'], $data['email'], $data['cedula'], $data['nuevaClave'], $data['emailActual']);
    } else {
        $stmt = $conn->prepare("UPDATE usuarios SET usuario = ?, email = ?, cedula = ? WHERE email = ?");
        $stmt->bind_param("ssss", $data['usuario'], $data['email'], $data['cedula'], $data['emailActual']);
    }

    if ($stmt->execute()) {
        jsonResponse(true, "Perfil actualizado correctamente");
    } else {
        jsonResponse(false, "Error al actualizar el perfil: " . $stmt->error);
    }

} catch (Exception $e) {
    http_response_code(500);
    jsonResponse(false, "Error en el servidor: " . $e->getMessage());
} finally {
    if (isset($db)) {
        $db->closeConnection();
    }
}
