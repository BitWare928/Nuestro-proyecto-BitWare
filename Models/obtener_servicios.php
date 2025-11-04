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

    $stmt = $conn->prepare("
        SELECT s.*, u.usuario as proveedor_nombre 
        FROM servicios s 
        JOIN usuarios u ON s.proveedor_email = u.email 
        WHERE s.estado = 'activo' 
        ORDER BY s.fecha_creacion DESC
    ");
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    $servicios = [];
    while ($row = $result->fetch_assoc()) {
        $servicios[] = [
            'id' => intval($row['id']),
            'titulo' => $row['titulo'],
            'descripcion' => $row['descripcion'],
            'categoria' => $row['categoria'],
            'precio' => $row['precio'] ? floatval($row['precio']) : null,
            'zona' => $row['zona'],
            'imagen' => $row['imagen'],
            'promedio_calificaciones' => floatval($row['promedio_calificaciones']),
            'total_calificaciones' => intval($row['total_calificaciones']),
            'proveedor_nombre' => $row['proveedor_nombre'],
            'proveedor_email' => $row['proveedor_email']
        ];
    }
    
    header('Content-Type: application/json');
    echo json_encode($servicios);
    
} catch (Exception $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode([]);
} finally {
    if (isset($db)) {
        $db->closeConnection();
    }
}
?>
