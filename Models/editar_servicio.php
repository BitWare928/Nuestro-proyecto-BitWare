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

    $servicio_id = $_POST['servicio_id'] ?? '';
    $titulo = trim($_POST['titulo'] ?? '');
    $descripcion = trim($_POST['descripcion'] ?? '');
    $categoria = trim($_POST['categoria'] ?? '');
    $precio = !empty($_POST['precio']) ? floatval($_POST['precio']) : null;
    $zona = trim($_POST['zona'] ?? '');
    $usuario_email = $_POST['usuario_email'] ?? '';

    // Validaciones
    if (empty($servicio_id) || empty($titulo) || empty($descripcion) || empty($categoria) || empty($zona)) {
        jsonResponse(false, "Todos los campos obligatorios deben ser completados");
    }

    $db = new Database();
    $conn = $db->getConnection();

    // Verificar que el servicio pertenece al usuario
    $stmt_check = $conn->prepare("SELECT id FROM servicios WHERE id = ? AND proveedor_email = ?");
    $stmt_check->bind_param("is", $servicio_id, $usuario_email);
    $stmt_check->execute();
    $result_check = $stmt_check->get_result();
    
    if ($result_check->num_rows === 0) {
        jsonResponse(false, "No tienes permisos para editar este servicio");
    }

    // Procesar imagen si se subió una nueva
    $imagen_path = null;
    if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) {
        $allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        $file_type = $_FILES['imagen']['type'];
        
        if (in_array($file_type, $allowed_types)) {
            $upload_dir = '../Views/Imgservicios/';
            if (!is_dir($upload_dir)) {
                mkdir($upload_dir, 0777, true);
            }
            
            $file_extension = pathinfo($_FILES['imagen']['name'], PATHINFO_EXTENSION);
            $filename = 'servicio_' . time() . '_' . md5($usuario_email) . '.' . $file_extension;
            $imagen_path = $upload_dir . $filename;
            
            if (move_uploaded_file($_FILES['imagen']['tmp_name'], $imagen_path)) {
                $imagen_path = 'Imgservicios/' . $filename;
                
                // Actualizar con nueva imagen
                $stmt = $conn->prepare("
                    UPDATE servicios 
                    SET titulo = ?, descripcion = ?, categoria = ?, precio = ?, zona = ?, imagen = ? 
                    WHERE id = ? AND proveedor_email = ?
                ");
                $stmt->bind_param("sssdssis", $titulo, $descripcion, $categoria, $precio, $zona, $imagen_path, $servicio_id, $usuario_email);
            } else {
                jsonResponse(false, "Error al subir la imagen");
            }
        } else {
            jsonResponse(false, "Tipo de archivo no permitido");
        }
    } else {
        // Actualizar sin cambiar la imagen
        $stmt = $conn->prepare("
            UPDATE servicios 
            SET titulo = ?, descripcion = ?, categoria = ?, precio = ?, zona = ? 
            WHERE id = ? AND proveedor_email = ?
        ");
        $stmt->bind_param("sssdsis", $titulo, $descripcion, $categoria, $precio, $zona, $servicio_id, $usuario_email);
    }

    if ($stmt->execute()) {
        jsonResponse(true, "Servicio actualizado exitosamente");
    } else {
        jsonResponse(false, "Error al actualizar el servicio: " . $stmt->error);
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
