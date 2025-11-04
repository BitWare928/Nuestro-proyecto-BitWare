<?php
require_once 'database.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit(0);

try {
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    if (!$data || !isset($data['email'])) {
        jsonResponse(false, "Email requerido");
    }

    $db = new Database();
    $conn = $db->getConnection();

    $stmt = $conn->prepare("SELECT localidad FROM usuarios WHERE email = ?");
    $stmt->bind_param("s", $data['email']);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        jsonResponse(false, "Usuario no encontrado");
    }

    $usuario = $result->fetch_assoc();
    jsonResponse(true, "Localidad obtenida", $usuario['localidad']);

} catch (Exception $e) {
    jsonResponse(false, "Error: " . $e->getMessage());
}
?>
