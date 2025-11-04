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

    if (!$data || !isset($data['usuario_email']) || !isset($data['servicio_id'])) {
        http_response_code(400);
        jsonResponse(false, "Datos JSON inválidos");
    }

    $usuario_email = $data['usuario_email'];
    $servicio_id = intval($data['servicio_id']);

    $db = new Database();
    $conn = $db->getConnection();

    // Verificar que el servicio existe y está activo
    $stmt = $conn->prepare("SELECT id, adquirido_por FROM servicios WHERE id = ? AND estado = 'activo'");
    $stmt->bind_param("i", $servicio_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        jsonResponse(false, "El servicio no existe o no está disponible");
    }

    $servicio = $result->fetch_assoc();
    $adquirido_por = $servicio['adquirido_por'] ? explode(',', $servicio['adquirido_por']) : [];

    // Verificar si YA adquirió el servicio
    if (in_array($usuario_email, $adquirido_por)) {
        jsonResponse(false, "Ya has adquirido este servicio");
    }

    // Agregar usuario a la lista (evitando duplicados)
    $adquirido_por[] = $usuario_email;
    $nueva_lista = implode(',', array_unique($adquirido_por));

    // Actualizar servicio
    $stmt = $conn->prepare("UPDATE servicios SET adquirido_por = ? WHERE id = ?");
    $stmt->bind_param("si", $nueva_lista, $servicio_id);
    
    if ($stmt->execute()) {
        jsonResponse(true, "Servicio adquirido correctamente");
    } else {
        jsonResponse(false, "Error al adquirir el servicio: " . $stmt->error);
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
