#!/usr/bin/env python3
"""Genera un QR con la marca del negocio y verifica que abra el link correcto.

Uso:  python3 hacer-qr.py "https://negocio.github.io" "NOMBRE DEL NEGOCIO" salida.png
Necesita: pip install qrcode opencv-python-headless (opencv solo para verificar)
"""
import sys
import qrcode
from PIL import Image, ImageDraw, ImageFont

url, nombre, salida = sys.argv[1], sys.argv[2], sys.argv[3]
FONDO, TEXTO, DORADO, GRIS = "#0c0a08", "#f1e9dc", "#c9a26a", "#a59886"  # ajustar a la paleta del negocio

qr = qrcode.QRCode(border=2, box_size=14, error_correction=qrcode.constants.ERROR_CORRECT_M)
qr.add_data(url); qr.make(fit=True)
img = qr.make_image(fill_color=FONDO, back_color=TEXTO).convert("RGB")
W, H = img.width + 80, img.height + 200
c = Image.new("RGB", (W, H), FONDO); c.paste(img, (40, 40))
d = ImageDraw.Draw(c)
fuente = lambda n, bold=False: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVu%s.ttf" % ("Serif-Bold" if bold else "Sans"), n)
for t, f, y, col in [(nombre.upper(), fuente(34, True), img.height + 62, DORADO),
                     ("Escaneá y reservá tu turno", fuente(22), img.height + 112, TEXTO),
                     (url.replace("https://", ""), fuente(18), img.height + 150, GRIS)]:
    d.text(((W - d.textlength(t, font=f)) / 2, y), t, font=f, fill=col)
c.save(salida)

try:  # verificación: el QR tiene que abrir exactamente el link
    import cv2
    leido = cv2.QRCodeDetector().detectAndDecode(cv2.imread(salida))[0]
    print("QR →", leido, "✅" if leido == url else "❌ NO COINCIDE")
except ImportError:
    print("QR generado (instalá opencv-python-headless para verificarlo)")
