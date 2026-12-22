#!/usr/bin/env bash

# MyBox - Instalador para contenedor LXC
# Basado en el patrón de Proxmox Helper Scripts
# License: MIT

source /dev/stdin <<<"$FUNCTIONS_FILE_PATH"
color
verb_ip6
catch_errors
setting_up_container
network_check
update_os

msg_info "Installing Dependencies"
$STD apt-get install -y curl
$STD apt-get install -y sudo
$STD apt-get install -y mc
$STD apt-get install -y git
$STD apt-get install -y wget
msg_ok "Installed Dependencies"

# Instalar Node.js 18
msg_info "Installing Node.js 18"
if ! command -v node &>/dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_18.x | bash - &>/dev/null
  $STD apt-get install -y nodejs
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

# Configurar firewall si está activo
if command -v ufw &>/dev/null; then
  msg_info "Configuring UFW firewall"
  ufw allow 3000/tcp &>/dev/null
  msg_ok "Configured UFW firewall"
elif command -v firewall-cmd &>/dev/null; then
  msg_info "Configuring firewalld"
  firewall-cmd --permanent --add-port=3000/tcp &>/dev/null
  firewall-cmd --reload &>/dev/null
  msg_ok "Configured firewalld"
fi

# Crear script de respaldo automático
msg_info "Creating backup script"
cat > /usr/local/bin/mybox-backup <<'EOF'
#!/bin/bash
BACKUP_DIR="/var/lib/mybox/backups"
mkdir -p "$BACKUP_DIR"
DATE=$(date +%Y%m%d_%H%M%S)
tar -czf "$BACKUP_DIR/mybox_backup_$DATE.tar.gz" /var/lib/mybox /opt/mybox/.env
# Mantener solo los últimos 7 respaldos
ls -t "$BACKUP_DIR"/mybox_backup_*.tar.gz 2>/dev/null | tail -n +8 | xargs -r rm
echo "Backup completed: mybox_backup_$DATE.tar.gz"
EOF
chmod +x /usr/local/bin/mybox-backup
msg_ok "Created backup script"

# Crear cron job para respaldos diarios
(crontab -u root 2>/dev/null; echo "0 2 * * * /usr/local/bin/mybox-backup") | crontab -u root -
msg_ok "Configured daily backup cron job"

# Crear script de actualización
msg_info "Creating update script"
cat > /usr/local/bin/mybox-update <<'EOF'
#!/bin/bash
cd /opt/mybox
echo "Updating MyBox..."
git fetch --all
git reset --hard origin/main
npm install --production
systemctl restart mybox
echo "MyBox updated successfully!"
EOF
chmod +x /usr/local/bin/mybox-update
msg_ok "Created update script"

# Configurar logs
msg_info "Configuring logs"
cat > /etc/logrotate.d/mybox <<EOF
/var/log/mybox/*.log {
    daily
    missingok
    rotate 7
    compress
    delaycompress
    notifempty
    create 0640 mybox mybox
}
EOF
msg_ok "Configured logs"

# Limpiar
msg_info "Cleaning up"
$STD apt-get -y autoremove
$STD apt-get -y autoclean
msg_ok "Cleaned"

motd_ssh
customize

msg_ok "Installation completed successfully!"
