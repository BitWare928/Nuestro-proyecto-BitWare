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

    if (!$data || !isset($data['email']) || !isset($data['clave'])) {
        http_response_code(400);
        jsonResponse(false, "Datos JSON inválidos");
    }

    $email = $data['email'];
    $clave = $data['clave'];

    $db = new Database();
    $conn = $db->getConnection();

    // Verificar contraseña
    $stmt = $conn->prepare("SELECT clave FROM usuarios WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        jsonResponse(false, "Usuario no encontrado");
    }

    $usuario = $result->fetch_assoc();

    // Cambiar esta línea para usar password_verify
    if (!password_verify($clave, $usuario['clave'])) {
        jsonResponse(false, "Contraseña incorrecta");
    }

    // Eliminar usuario
    $stmt = $conn->prepare("DELETE FROM usuarios WHERE email = ?");
    $stmt->bind_param("s", $email);

    if ($stmt->execute()) {
        jsonResponse(true, "Cuenta eliminada correctamente");
    } else {
        jsonResponse(false, "Error al eliminar la cuenta: " . $stmt->error);
    }

} catch (Exception $e) {
    http_response_code(500);
    jsonResponse(false, "Error en el servidor: " . $e->getMessage());
} finally {
    if (isset($db)) {
        $db->closeConnection();
    }
}
