# Guía de Contribución - MyBox

¡Gracias por tu interés en contribuir a MyBox! 🎉

## 📋 Tabla de Contenidos

- [Código de Conducta](#código-de-conducta)
- [Cómo Contribuir](#cómo-contribuir)
- [Reportar Bugs](#reportar-bugs)
- [Sugerir Mejoras](#sugerir-mejoras)
- [Pull Requests](#pull-requests)
- [Estándar de Código](#estándar-de-código)
- [Commits](#commits)

## 📜 Código de Conducta

Este proyecto y la comunidad se comprometen a hacer que la participación sea una experiencia libre de acosos para todos, independientemente de:

- Edad, tamaño corporal, discapacidad étnica o étnica
- Nivel de experiencia, educación, estatus socioeconómico
- Nacionalidad, apariencia personal, raza, casta
- Color de la piel, religión o edad

## 🤝 Cómo Contribuir

### Formas de Contribuir

1. **Reportar bugs** - Ayúdanos a identificar y corregir errores
2. **Sugerir features** - Propón nuevas funcionalidades
3. **Mejorar documentación** - Corrige o mejora la documentación
4. **Contribuir código** - Envía pull requests con nuevas funcionalidades
5. **Responder issues** - Ayuda a otros usuarios
6. **Difundir el proyecto** - ¡Comparte MyBox!

## 🐛 Reportar Bugs

Antes de reportar un bug, verifica que:

- [ ] El bug no ha sido reportado ya
- [ ] Estás usando la última versión
- [ ] Has revisado la documentación

### Cómo reportar un bug

Crea un issue con la siguiente información:

**Título:** Breve descripción del bug

**Descripción:**
```
Describe el bug de forma clara y concisa.
```

**Pasos para reproducir:**
1. Ve a '...'
2. Haz clic en '....'
3. Desplázate hacia abajo hasta '....'
4. Ve el error

**Comportamiento esperado:**
```
Describe lo que esperabas que sucediera.
```

**Capturas de pantalla:**
Si aplica, agrega capturas de pantalla para ayudar a explicar el problema.

**Información del sistema:**
- OS: [ej. Debian 12]
- Node.js: [ej. 18.16.0]
- Navegador: [ej. Chrome 120]
- Versión de MyBox: [ej. 1.0.0]

**Logs:**
```
Si aplica, pega los logs relevantes.
```

## 💡 Sugerir Mejoras

Crea un issue con el título "Feature: [tu idea]" e incluye:

- [ ] Descripción clara de la funcionalidad
- [ ] Por qué sería útil
- [ ] Cómo funcionaría
- [ ] Alternativas consideradas

## 🔀 Pull Requests

### Proceso

1. **Fork el repositorio**
   ```bash
   # Haz fork en GitHub
   # Luego clona tu fork
   git clone https://github.com/TU-USUARIO/mybox.git
   ```

2. **Crea una rama para tu feature**
   ```bash
   git checkout -b feature/mi-nueva-funcionalidad
   ```

3. **Haz tus cambios**
   - Escribe código limpio y comentado
   - Sigue el estándar de código
   - Agrega tests si es aplicable

4. **Commit tus cambios**
   ```bash
   git add .
   git commit -m "feat: agregar nueva funcionalidad X"
   ```

5. **Push a tu fork**
   ```bash
   git push origin feature/mi-nueva-funcionalidad
   ```

6. **Abre un Pull Request**
   - Ve al repositorio original
   - Haz clic en "New Pull Request"
   - Selecciona tu rama
   - Completa el template

### Template de Pull Request

```markdown
## Descripción
Breve descripción de los cambios

## Tipo de cambio
- [ ] Bug fix (cambio que corrige un issue)
- [ ] Nueva feature (cambio que agrega funcionalidad)
- [ ] Breaking change (fix o feature que rompería funcionalidad existente)
- [ ] Documentación (cambios en documentación)

## ¿Cómo se ha probado?
Descripción de las pruebas realizadas

## Checklist:
- [ ] Mi código sigue el estándar de proyecto
- [ ] He actualizado la documentación
- [ ] No genero nuevos warnings
- [ ] He agregado tests que prueban que mi fix/feature funciona
- [ ] Tests unitarios nuevos y existentes pasan localmente
```

## 📝 Estándar de Código

### JavaScript

```javascript
// ✅ BIEN: Nombres descriptivos, comentarios útiles
/**
 * Calcula el stock total de un artículo
 * @param {Object} item - El artículo a calcular
 * @returns {Number} Stock total disponible
 */
function calculateTotalStock(item) {
  return item.stock - item.reserved;
}

// ❌ MAL: Nombres vagos, sin comentarios
function calc(x) {
  return x.s - x.r;
}
```

### CSS

```css
/* ✅ BIEN: Variables CSS, nombres descriptivos */
:root {
  --primary-color: #3498db;
  --spacing-md: 1rem;
}

.button {
  padding: var(--spacing-md);
  background-color: var(--primary-color);
}

/* ❌ MAL: Valores hardcoded, nombres genéricos */
.btn1 {
  padding: 16px;
  background-color: #3498db;
}
```

### Estructura de Archivos

```
mybox/
├── server.js              # Servidor principal
├── db/
│   └── database.js        # Inicialización de BD
├── routes/
│   ├── auth.js            # Rutas de autenticación
│   ├── items.js           # Rutas de artículos
│   └── ...
├── middleware/
│   └── auth.js            # Middleware de auth
├── public/
│   ├── index.html         # Frontend principal
│   ├── css/
│   │   ├── styles.css     # Estilos
│   │   └── themes.css     # Temas
│   └── js/
│       ├── api.js         # Cliente API
│       └── app.js         # Lógica de la app
└── package.json
```

## 📌 Commits

### Formato

Usa [Conventional Commits](https://www.conventionalcommits.org/):

```
<tipo>(<ámbito>): <descripción>

[cuerpo]

[footer]
```

### Tipos

- `feat`: Nueva funcionalidad
- `fix`: Corrección de bug
- `docs`: Cambios en documentación
- `style`: Cambios de formato (no afectan código)
- `refactor`: Refactorización de código
- `test`: Agregar tests
- `chore`: Tareas de mantenimiento

### Ejemplos

```bash
# ✅ BIEN
git commit -m "feat(items): agregar filtro por categoría

Agrega la posibilidad de filtrar artículos por categoría
en la vista de inventario.

Closes #123"

# ❌ MAL
git commit -m "arreglé el filtro"
```

## 🧪 Tests

Si agregas tests, asegúrate de:

- [ ] Los tests pasan localmente
- [ ] Cubren los casos principales
- [ ] No hay tests redundantes

## 📚 Documentación

Actualiza la documentación cuando:

- [ ] Agregas una nueva funcionalidad
- [ ] Cambias la API
- [ ] Modificas la configuración

Archivos importantes:
- `README.md` - Documentación principal
- `CHANGELOG.md` - Historial de cambios
- `GUIA-INSTALACION-RAPIDA.md` - Guía de instalación

## 🎯 Prioridades Actuales

Estas son las áreas donde más ayuda necesitamos:

1. **Escaneo QR real** - Implementar decodificación con jsQR
2. **Tests unitarios** - Agregar cobertura de tests
3. **Documentación API** - Documentar todos los endpoints
4. **Mejoras de UI/UX** - Optimizar experiencia de usuario
5. **Performance** - Optimizar consultas y renders

## ❓ ¿Necesitas Ayuda?

- 💬 [Discusiones](https://github.com/tu-usuario/mybox/discussions)
- 🐛 [Issues](https://github.com/tu-usuario/mybox/issues)
- 📧 Email: tu-email@ejemplo.com

## 📄 Licencia

Al contribuir, aceptas que tus contribuciones serán licenciadas bajo MIT.

---

**¡Gracias por contribuir a MyBox!** 🎉
