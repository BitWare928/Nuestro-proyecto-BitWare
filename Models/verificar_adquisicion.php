<?php
require_once 'database.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    if (!isset($_GET['usuario_email']) || !isset($_GET['servicio_id'])) {
        jsonResponse(false, "Parámetros requeridos");
    }

    $usuario_email = $_GET['usuario_email'];
    $servicio_id = intval($_GET['servicio_id']);

    $db = new Database();
    $conn = $db->getConnection();

    $stmt = $conn->prepare("SELECT adquirido_por FROM servicios WHERE id = ?");
    $stmt->bind_param("i", $servicio_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        jsonResponse(true, "Servicio no encontrado", ['adquirido' => false]);
    }

    $servicio = $result->fetch_assoc();
    $adquirido_por = $servicio['adquirido_por'] ? explode(',', $servicio['adquirido_por']) : [];
    
    $adquirido = in_array($usuario_email, $adquirido_por);

    jsonResponse(true, "Verificación completada", ['adquirido' => $adquirido]);

} catch (Exception $e) {
    jsonResponse(false, "Error: " . $e->getMessage());
}
?>
