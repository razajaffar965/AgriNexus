import ssl
import socket
import sys

HOST = "ac-akpdcxe-shard-00-00.7oerlue.mongodb.net"
PORT = 27017

print("Python version:", sys.version)
print("OpenSSL version:", ssl.OPENSSL_VERSION)
print("Testing MongoDB TLS connection...")

context = ssl.create_default_context()
context.minimum_version = ssl.TLSVersion.TLSv1_2

try:
    with socket.create_connection((HOST, PORT), timeout=15) as sock:
        print("TCP connection: SUCCESS")

        with context.wrap_socket(
            sock,
            server_hostname=HOST
        ) as secure_socket:

            print("TLS handshake: SUCCESS")
            print("TLS version:", secure_socket.version())
            print("Cipher:", secure_socket.cipher())
            print("Certificate verification: PASSED")

except Exception as error:
    print("TLS handshake: FAILED")
    print("Error type:", type(error).__name__)
    print("Error:", error)