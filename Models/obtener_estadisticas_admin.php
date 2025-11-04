<?php
require_once 'database.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    $db = new Database();
    $conn = $db->getConnection();

    // Obtener total de usuarios
    $stmt = $conn->prepare("SELECT COUNT(*) as total FROM usuarios");
    $stmt->execute();
    $result = $stmt->get_result();
    $totalUsuarios = $result->fetch_assoc()['total'];

    // Obtener total de servicios activos
    $stmt = $conn->prepare("SELECT COUNT(*) as total FROM servicios WHERE estado = 'activo'");
    $stmt->execute();
    $result = $stmt->get_result();
    $totalServicios = $result->fetch_assoc()['total'];

    // Reportes pendientes (puedes ajustar según tu tabla de reportes)
    $reportesPendientes = 0; // Por defecto 0 hasta que implementes reportes

    jsonResponse(true, "Estadísticas obtenidas", [
        'totalUsuarios' => intval($totalUsuarios),
        'totalServicios' => intval($totalServicios),
        'reportesPendientes' => $reportesPendientes
    ]);

} catch (Exception $e) {
    jsonResponse(false, "Error: " . $e->getMessage());
}
?>
