<?php
require_once 'database.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    if (!isset($_GET['email'])) {
        jsonResponse(false, "Email requerido");
    }

    $email = $_GET['email'];

    $db = new Database();
    $conn = $db->getConnection();

    // Obtener todos los servicios que contengan el email en adquirido_por
    $stmt = $conn->prepare("
        SELECT s.*, u.usuario as proveedor_nombre
        FROM servicios s
        JOIN usuarios u ON s.proveedor_email = u.email
        WHERE s.adquirido_por LIKE ? 
        AND s.estado = 'activo'
        ORDER BY s.fecha_creacion DESC
    ");
    $search_term = '%' . $email . '%';
    $stmt->bind_param("s", $search_term);
    $stmt->execute();
    $result = $stmt->get_result();

    $servicios = [];
    while ($row = $result->fetch_assoc()) {
        // Verificar que realmente contiene el email (no solo parte del email)
        $adquirido_por = $row['adquirido_por'] ? explode(',', $row['adquirido_por']) : [];
        if (in_array($email, $adquirido_por)) {
            $servicios[] = $row;
        }
    }

    jsonResponse(true, "Servicios adquiridos obtenidos", $servicios);

} catch (Exception $e) {
    jsonResponse(false, "Error: " . $e->getMessage());
}
?>
