<?php
require_once 'database.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    if (!isset($_GET['usuario_email'])) {
        http_response_code(400);
        jsonResponse(false, "Email requerido");
    }

    $usuario_email = $_GET['usuario_email'];

    $db = new Database();
    $conn = $db->getConnection();

    // Obtener estadísticas del proveedor
    $stmt = $conn->prepare("
        SELECT 
            COALESCE(AVG(s.promedio_calificaciones), 0) as promedio,
            COALESCE(SUM(s.total_calificaciones), 0) as total_calificaciones,
            COUNT(s.id) as total_servicios
        FROM servicios s 
        WHERE s.proveedor_email = ? AND s.estado = 'activo'
    ");
    
    $stmt->bind_param("s", $usuario_email);
    $stmt->execute();
    $result = $stmt->get_result();
    $estadisticas = $result->fetch_assoc();

    jsonResponse(true, "Estadísticas obtenidas", [
        'promedio' => floatval($estadisticas['promedio']),
        'total_calificaciones' => intval($estadisticas['total_calificaciones']),
        'total_servicios' => intval($estadisticas['total_servicios'])
    ]);

} catch (Exception $e) {
    http_response_code(500);
    jsonResponse(false, "Error en el servidor: " . $e->getMessage());
} finally {
    if (isset($db)) {
        $db->closeConnection();
    }
}
?>
