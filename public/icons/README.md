# Iconos de MyBox

Esta carpeta debe contener los iconos para la PWA (Progressive Web App) y favicon.

## Iconos requeridos

- icon-72x72.png
- icon-96x96.png
- icon-128x128.png
- icon-144x144.png
- icon-152x152.png
- icon-192x192.png
- icon-384x384.png
- icon-512x512.png
- favicon.ico (32x32)
- apple-touch-icon.png (180x180)

## Herramientas para generar iconos

1. **Online**: [RealFaviconGenerator](https://realfavicongenerator.net/)
2. **Desktop**: [ImageMagick](https://imagemagick.org/)
3. **Diseño**: [Figma](https://www.figma.com/), [Canva](https://www.canva.com/)

## Comando para redimensionar (ImageMagick)

```bash
# Desde un icono fuente de 512x512
for size in 72 96 128 144 152 192 384 512; do
  convert icon-source.png -resize ${size}x${size} icon-${size}x${size}.png
done

# Crear favicon
convert icon-source.png -resize 32x32 favicon.ico

# Apple touch icon
convert icon-source.png -resize 180x180 apple-touch-icon.png
```

## Diseño del logo

El logo de MyBox debe:
- Ser reconocible en tamaños pequeños
- Usar colores que funcionen en todos los temas
- Representar gestión de inventario o cajas
- Incluir las letras "MB" o un icono de caja

## Colores sugeridos

- Primario: #3498db (azul)
- Secundario: #2ecc71 (verde)
- Fondo oscuro: #1a1a1a
- Fondo claro: #ffffff

---

**Nota**: Estos iconos son opcionales pero recomendados para una mejor experiencia de PWA.
