<?php
require_once 'database.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Manejar preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    // Verificar método HTTP
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        jsonResponse(false, "Método no permitido");
    }

    // Obtener datos POST
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    // Validar datos recibidos
    if (!$data || !isset($data['email']) || !isset($data['clave'])) {
        http_response_code(400);
        jsonResponse(false, "Datos JSON inválidos");
    }

    $email = $data['email'];
    $clave = $data['clave'];

    // Crear instancia de base de datos
    $db = new Database();
    $conn = $db->getConnection();

    // Buscar usuario en la base de datos
    $stmt = $conn->prepare("SELECT email, clave, proveedor, usuarioadmin FROM usuarios WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        jsonResponse(false, "Usuario no encontrado: " . $email);
        exit;
    }

    $usuario = $result->fetch_assoc();

    // DEPURACIÓN: Mostrar datos recibidos
    error_log("Email buscado: " . $email);
    error_log("Contraseña recibida: " . $clave);
    error_log("Contraseña en BD: " . $usuario['clave']);
    error_log("Proveedor en BD: " . $usuario['proveedor']);

    // Verificar contraseña con password_verify()
    if (!password_verify($clave, $usuario['clave'])) {
        jsonResponse(false, "Contraseña incorrecta. Intenta nuevamente");
        exit;
    }

    // Determinar el rol según usuarioadmin y proveedor (MANEJA NULL)
$usuarioadmin = isset($usuario['usuarioadmin']) && $usuario['usuarioadmin'] !== null ? strtolower(trim($usuario['usuarioadmin'])) : '';
$proveedor = $usuario['proveedor'] !== null ? strtolower(trim($usuario['proveedor'])) : '';

error_log("DEBUG - usuarioadmin valor: '" . $usuarioadmin . "'");
error_log("DEBUG - proveedor valor: '" . $proveedor . "'");

if (!empty($usuarioadmin) && ($usuarioadmin === 'si' || $usuarioadmin === 'yes' || $usuarioadmin === 'true' || $usuarioadmin === '1')) {
    $rol = 'admin';
    error_log("✅ USUARIO ADMIN DETECTADO: " . $email);
} elseif (!empty($proveedor) && ($proveedor === 'si' || $proveedor === 'yes' || $proveedor === 'true' || $proveedor === '1')) {
    $rol = 'proveedor';
    error_log("✅ USUARIO PROVEEDOR DETECTADO: " . $email);
} else {
    $rol = 'cliente';
    error_log("✅ USUARIO CLIENTE DETECTADO: " . $email);
}

    jsonResponse(true, "Login exitoso", [
        'email' => $usuario['email'],
        'rol' => $rol
    ]);
exit;
} catch (Exception $e) {
    http_response_code(500);
    jsonResponse(false, "Error en el servidor: " . $e->getMessage());
} finally {
    if (isset($db)) {
        $db->closeConnection();
    }
}