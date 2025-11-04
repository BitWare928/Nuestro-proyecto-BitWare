<?php

class Database

{

    private $host = "localhost";

    private $username = "root";

    private $password = "";

    private $dbname = "bitware_database";

    private $conn;



    public function __construct()

    {

        $this->conn = new mysqli($this->host, $this->username, $this->password, $this->dbname);



        if ($this->conn->connect_error) {

            throw new Exception("Error de conexión: " . $this->conn->connect_error);

        }

    }



    public function getConnection()

    {

        return $this->conn;

    }



    public function closeConnection()

    {

        if ($this->conn) {

            $this->conn->close();

        }

    }



    public function insertUsuario($data)
{
    // Hashear automáticamente SIEMPRE la contraseña
    $clave_hash = password_hash($data['clave'], PASSWORD_DEFAULT);
    
    $stmt = $this->conn->prepare("INSERT INTO usuarios (usuario, cedula, email, clave, proveedor, localidad) VALUES (?, ?, ?, ?, ?, ?)");
    if (!$stmt) {
        throw new Exception("Error al preparar consulta: " . $this->conn->error);
    }

    $stmt->bind_param("ssssss", $data['usuario'], $data['cedula'], $data['email'], $clave_hash, $data['proveedor'], $data['localidad']);

    if (!$stmt->execute()) {
        throw new Exception("Error al ejecutar consulta: " . $stmt->error);
    }

    $stmt->close();
    return true;
}

}



function jsonResponse($success, $message, $data = [])

{

    header('Content-Type: application/json');

    echo json_encode([

        'success' => $success,

        'message' => $message,

        'data' => $data

    ]);

    exit();

}
