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

    if (!$data || !isset($data['servicio_id']) || !isset($data['puntuacion']) || !isset($data['usuario_email'])) {
        http_response_code(400);
        jsonResponse(false, "Datos JSON inválidos");
    }

    $servicio_id = intval($data['servicio_id']);
    $puntuacion = floatval($data['puntuacion']);
    $usuario_email = $data['usuario_email'];
    $comentario = trim($data['comentario'] ?? '');

    // Validar puntuación
    $puntuacionesValidas = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0];
    if (!in_array($puntuacion, $puntuacionesValidas)) {
        jsonResponse(false, "Puntuación inválida");
    }

    $db = new Database();
    $conn = $db->getConnection();

    // Iniciar transacción
    $conn->begin_transaction();

    try {
        // Insertar o actualizar calificación
        $stmt = $conn->prepare("
            INSERT INTO calificaciones (servicio_id, usuario_email, puntuacion, comentario) 
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE puntuacion = VALUES(puntuacion), comentario = VALUES(comentario)
        ");
        $stmt->bind_param("isds", $servicio_id, $usuario_email, $puntuacion, $comentario);
        $stmt->execute();

        // Calcular nuevo promedio
        $stmt = $conn->prepare("
            SELECT AVG(puntuacion) as promedio, COUNT(*) as total 
            FROM calificaciones 
            WHERE servicio_id = ?
        ");
        $stmt->bind_param("i", $servicio_id);
        $stmt->execute();
        $result = $stmt->get_result();
        $calificacion_data = $result->fetch_assoc();

        // Actualizar servicio
        $stmt = $conn->prepare("
            UPDATE servicios 
            SET promedio_calificaciones = ?, total_calificaciones = ? 
            WHERE id = ?
        ");
        $stmt->bind_param("dii", $calificacion_data['promedio'], $calificacion_data['total'], $servicio_id);
        $stmt->execute();

        $conn->commit();
        
        jsonResponse(true, "Calificación guardada", [
            'nuevo_promedio' => floatval($calificacion_data['promedio']),
            'total_calificaciones' => intval($calificacion_data['total'])
        ]);

    } catch (Exception $e) {
        $conn->rollback();
        throw $e;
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
