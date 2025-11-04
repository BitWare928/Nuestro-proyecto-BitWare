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

    // Servicios adquiridos (contando realmente)
    $serviciosAdquiridos = 0;
    $stmt_servicios = $conn->prepare("SELECT adquirido_por FROM servicios WHERE estado = 'activo'");
    $stmt_servicios->execute();
    $result_servicios = $stmt_servicios->get_result();
    
    while ($row = $result_servicios->fetch_assoc()) {
        $adquirido_por = $row['adquirido_por'] ? explode(',', $row['adquirido_por']) : [];
        if (in_array($email, $adquirido_por)) {
            $serviciosAdquiridos++;
        }
    }

    // Proveedores favoritos (distinct)
    $proveedoresFavoritos = 0;
    $stmt_proveedores = $conn->prepare("
        SELECT DISTINCT s.proveedor_email
        FROM servicios s
        WHERE s.adquirido_por LIKE ? AND s.estado = 'activo'
    ");
    $search_term = '%' . $email . '%';
    $stmt_proveedores->bind_param("s", $search_term);
    $stmt_proveedores->execute();
    $result_proveedores = $stmt_proveedores->get_result();
    $proveedoresFavoritos = $result_proveedores->num_rows;

    // Calificaciones dadas
    $stmt_calificaciones = $conn->prepare("SELECT COUNT(*) as total FROM calificaciones WHERE usuario_email = ?");
    $stmt_calificaciones->bind_param("s", $email);
    $stmt_calificaciones->execute();
    $result_calificaciones = $stmt_calificaciones->get_result();
    $calificacionesDadas = $result_calificaciones->fetch_assoc()['total'];

    jsonResponse(true, "Estadísticas obtenidas", [
        'serviciosAdquiridos' => intval($serviciosAdquiridos),
        'proveedoresFavoritos' => intval($proveedoresFavoritos),
        'calificacionesDadas' => intval($calificacionesDadas)
    ]);

} catch (Exception $e) {
    jsonResponse(false, "Error: " . $e->getMessage());
}
?>
