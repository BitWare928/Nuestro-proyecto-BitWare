<?php
require_once 'database.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    if (!isset($_GET['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'ID de servicio requerido']);
        exit;
    }

    $servicio_id = intval($_GET['id']);

    $db = new Database();
    $conn = $db->getConnection();

    $stmt = $conn->prepare("
        SELECT * FROM servicios 
        WHERE id = ?
    ");
    
    $stmt->bind_param("i", $servicio_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Servicio no encontrado']);
        exit;
    }
    
    $servicio = $result->fetch_assoc();
    
    header('Content-Type: application/json');
    echo json_encode($servicio);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Error en el servidor: ' . $e->getMessage()]);
} finally {
    if (isset($db)) {
        $db->closeConnection();
    }
}
?>
