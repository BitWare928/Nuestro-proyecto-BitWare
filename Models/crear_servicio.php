<?php
require_once 'database.php';

// Solo definir la función si no existe
if (!function_exists('jsonResponse')) {
    function jsonResponse($success, $message) {
        header('Content-Type: application/json');
        echo json_encode(['success' => $success, 'message' => $message]);
        exit;
    }
}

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

    // Obtener datos del formulario
    $proveedor_email = $_POST['proveedor_email'] ?? '';
    $titulo = trim($_POST['titulo'] ?? '');
    $descripcion = trim($_POST['descripcion'] ?? '');
    $categoria = trim($_POST['categoria'] ?? '');
    $precio = !empty($_POST['precio']) ? floatval($_POST['precio']) : null;
    $zona = trim($_POST['zona'] ?? '');

    // Validaciones
    if (empty($proveedor_email)) {
        jsonResponse(false, "Error: No se encontró el email del proveedor");
    }

    if (empty($titulo) || empty($descripcion) || empty($categoria) || empty($zona)) {
        jsonResponse(false, "Todos los campos obligatorios deben ser completados");
    }

    // Validar que el precio sea numérico si se proporciona
    if ($precio !== null && $precio < 0) {
        jsonResponse(false, "El precio no puede ser negativo");
    }

    // Procesar imagen - RUTA CORREGIDA
    $imagen_path = null;
    if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) {
        $allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        $file_type = $_FILES['imagen']['type'];
        
        if (in_array($file_type, $allowed_types)) {
            // Ruta corregida para Views/Imgservicios
            $upload_dir = '../Views/Imgservicios/';
            if (!is_dir($upload_dir)) {
                mkdir($upload_dir, 0777, true);
            }
            
            $file_extension = pathinfo($_FILES['imagen']['name'], PATHINFO_EXTENSION);
            $filename = 'servicio_' . time() . '_' . md5($proveedor_email) . '.' . $file_extension;
            $imagen_path = $upload_dir . $filename;
            
            if (move_uploaded_file($_FILES['imagen']['tmp_name'], $imagen_path)) {
                // Guardar solo el nombre del archivo en la base de datos
                $imagen_path = 'Imgservicios/' . $filename;
            } else {
                jsonResponse(false, "Error al subir la imagen");
            }
        } else {
            jsonResponse(false, "Tipo de archivo no permitido. Solo se aceptan JPEG, PNG, GIF y WebP");
        }
    }

    $db = new Database();
    $conn = $db->getConnection();

    // Verificar que el proveedor existe
    $stmt_check = $conn->prepare("SELECT email FROM usuarios WHERE email = ?");
    $stmt_check->bind_param("s", $proveedor_email);
    $stmt_check->execute();
    $result_check = $stmt_check->get_result();
    
    if ($result_check->num_rows === 0) {
        jsonResponse(false, "Error: El proveedor no existe en el sistema");
    }

    // Insertar servicio con estado 'activo'
    $stmt = $conn->prepare("
        INSERT INTO servicios (proveedor_email, titulo, descripcion, categoria, precio, zona, imagen, estado) 
        VALUES (?, ?, ?, ?, ?, ?, ?, 'activo')
    ");
    
    $stmt->bind_param("ssssdss", $proveedor_email, $titulo, $descripcion, $categoria, $precio, $zona, $imagen_path);
    
    if ($stmt->execute()) {
        jsonResponse(true, "Servicio creado exitosamente. ");
    } else {
        jsonResponse(false, "Error al crear el servicio: " . $stmt->error);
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
