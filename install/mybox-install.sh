#!/usr/bin/env bash

# MyBox - Instalador para contenedor LXC
# License: MIT

# Funciones básicas de logging
msg_info() { echo -e "\e[1;36m→ $1\e[0m"; }
msg_ok() { echo -e "\e[1;92m✓ $1\e[0m"; }
msg_error() { echo -e "\e[1;91m✗ $1\e[0m"; }

# Colores
DGN="\e[32m"
BGN="\e[4;92m"
CL="\e[0m"

# Actualizar sistema (solo índices, no upgrade completo para no consumir muchos recursos)
msg_info "Updating system"
apt-get update -qq
msg_ok "System updated"

# Instalar dependencias básicas
msg_info "Installing Dependencies"
apt-get install -y curl sudo mc git wget
msg_ok "Installed Dependencies"

# Instalar Node.js 18
msg_info "Installing Node.js 18"
if ! command -v node &>/dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_18.x | bash - &>/dev/null
  apt-get install -y nodejs
fi
msg_ok "Installed Node.js $(node --version)"

# Crear usuario y directorios
msg_info "Setting up MyBox directories"
if ! id "mybox" &>/dev/null; then
  useradd -m -s /bin/bash mybox
fi
mkdir -p /opt/mybox
mkdir -p /var/lib/mybox
mkdir -p /var/log/mybox
chown -R mybox:mybox /opt/mybox /var/lib/mybox /var/log/mybox
msg_ok "Set up MyBox directories"

# Clonar o actualizar MyBox
msg_info "Installing MyBox application"
cd /opt/mybox
if [ -d ".git" ]; then
  git fetch --all &>/dev/null
  git reset --hard origin/main &>/dev/null
else
  git clone https://github.com/bobtailcarajas/mybox.git . &>/dev/null
fi
msg_ok "Installed MyBox application"

# Instalar dependencias de Node.js
msg_info "Installing Node.js dependencies"
su - mybox -c "cd /opt/mybox && npm install --production" &>/dev/null
msg_ok "Installed Node.js dependencies"

# Configurar variables de entorno
msg_info "Configuring MyBox environment"
if [ ! -f "/opt/mybox/.env" ]; then
  JWT_SECRET=$(openssl rand -base64 32)
  cat > /opt/mybox/.env <<EOF
PORT=3000
JWT_SECRET=$JWT_SECRET
NODE_ENV=production
DB_PATH=/var/lib/mybox/mybox.db
EOF
  chown mybox:mybox /opt/mybox/.env
fi
msg_ok "Configured MyBox environment"

# Crear archivo de base de datos
msg_info "Initializing database"
su - mybox -c "cd /opt/mybox && node -e \"require('./db/database.js').initialize()\"" &>/dev/null
msg_ok "Initialized database"

# Crear servicio systemd
msg_info "Creating systemd service"
cat > /etc/systemd/system/mybox.service <<EOF
[Unit]
Description=MyBox Inventory Management System
After=network.target

[Service]
Type=simple
User=mybox
WorkingDirectory=/opt/mybox
Environment=NODE_ENV=production
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF
msg_ok "Created systemd service"

# Iniciar y habilitar el servicio
msg_info "Starting MyBox service"
systemctl daemon-reload
systemctl enable mybox
systemctl start mybox
msg_ok "Started MyBox service"

# Esperar a que el servicio esté listo
msg_info "Waiting for MyBox service to be ready"
sleep 5
msg_ok "MyBox service is ready"

# Configurar firewall si existe
msg_info "Configuring firewall"
if command -v ufw &>/dev/null; then
  ufw allow 3000/tcp
  msg_ok "Configured UFW firewall"
elif command -v firewall-cmd &>/dev/null; then
  firewall-cmd --permanent --add-port=3000/tcp
  firewall-cmd --reload
  msg_ok "Configured firewalld"
else
  msg_ok "No firewall detected"
fi

# Mostrar información de acceso
echo
echo -e "${DGN}MyBox Installation Complete!${CL}"
echo -e "${DGN}Access URL: ${BGN}http://$(hostname -I | awk '{print $1}'):3000${CL}"
echo -e "${DGN}Default login: ${BGN}admin / admin123${CL}"
echo -e "${DGN}⚠ Important: Change the default password after first login!${CL}"
echo