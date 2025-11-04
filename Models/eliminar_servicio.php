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

    if (!$data || !isset($data['servicio_id']) || !isset($data['usuario_email'])) {
        http_response_code(400);
        jsonResponse(false, "Datos JSON inválidos");
    }

    $servicio_id = intval($data['servicio_id']);
    $usuario_email = $data['usuario_email'];

    $db = new Database();
    $conn = $db->getConnection();

    // Verificar que el servicio pertenece al usuario
    $stmt_check = $conn->prepare("SELECT id FROM servicios WHERE id = ? AND proveedor_email = ?");
    $stmt_check->bind_param("is", $servicio_id, $usuario_email);
    $stmt_check->execute();
    $result_check = $stmt_check->get_result();
    
    if ($result_check->num_rows === 0) {
        jsonResponse(false, "No tienes permisos para eliminar este servicio");
    }

    // Eliminar servicio
    $stmt = $conn->prepare("DELETE FROM servicios WHERE id = ? AND proveedor_email = ?");
    $stmt->bind_param("is", $servicio_id, $usuario_email);

    if ($stmt->execute()) {
        jsonResponse(true, "Servicio eliminado correctamente");
    } else {
        jsonResponse(false, "Error al eliminar el servicio: " . $stmt->error);
    }

} catch (Exception $e) {
    http_response_code(500);
    jsonResponse(false, "Error en el servidor: " . $e->getMessage());
} finally {
    if (isset($db)) {
        $db->closeConnection();
    }
}
?>
