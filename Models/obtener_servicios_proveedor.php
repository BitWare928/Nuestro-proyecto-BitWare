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

    $stmt = $conn->prepare("
        SELECT * FROM servicios 
        WHERE proveedor_email = ? 
        ORDER BY fecha_creacion DESC
    ");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    $servicios = [];
    while ($row = $result->fetch_assoc()) {
        $servicios[] = $row;
    }

    jsonResponse(true, "Servicios obtenidos", $servicios);

} catch (Exception $e) {
    jsonResponse(false, "Error: " . $e->getMessage());
}
?>
