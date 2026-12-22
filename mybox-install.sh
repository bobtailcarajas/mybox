#!/usr/bin/env bash
source <(curl -s https://raw.githubusercontent.com/tteck/Proxmox/main/misc/build.func)
# MyBox - Aplicación de gestión de inventario con códigos QR
# Basado en el patrón de Proxmox Helper Scripts
# License: MIT

function header_info {
clear
cat <<"EOF"
    __  __         ____      
   / / / /__  __  / __ )___ 
  / /_/ / _ \/ / / / __  _ \
 / __  /  __/ /_/ / /_/ / / /
/_/ /_/\___/\__, /_____/_/ / 
            /____/           
 
EOF
}
header_info
echo -e "Loading..."
APP="MyBox"
var_disk="8"
var_cpu="2"
var_ram="2048"
var_os="debian"
var_version="12"

# Verificar que las funciones de build.func están disponibles
if ! declare -f variables >/dev/null 2>&1; then
  echo "Error: No se pueden cargar las funciones de Proxmox Helper Scripts"
  exit 1
fi

# Ejecutar las funciones de inicialización
variables
color
catch_errors

# Verificar que NEXTID está definido
if [[ -z "$NEXTID" ]]; then
  echo "Error: No se pudo determinar el siguiente ID disponible"
  exit 1
fi

# Función para preguntar si quiere VM o LXC
function ask_vm_or_lxc() {
  if whiptail --backtitle "Proxmox VE Helper Scripts" --title "${APP} Installation" --yesno "Would you like to create a Virtual Machine (VM) or a Container (LXC)?\n\nYES = Virtual Machine (VM)\nNO = Container (LXC)" 12 70; then
    # VM seleccionada
    msg_info "Creating Virtual Machine"
    create_vm
  else
    # LXC seleccionado
    msg_info "Creating Container"
    create_lxc
  fi
}

# Función para crear VM
function create_vm() {
  # Configuración por defecto para VM
  VM_ID=$NEXTID
  VM_NAME=$NSAPP
  VM_DISK=$var_disk
  VM_CPU=$var_cpu
  VM_RAM=$var_ram
  VM_OS=$var_os
  VM_VERSION=$var_version
  VM_BRIDGE="vmbr0"
  VM_NETWORK="dhcp"
  
  # Mostrar configuración
  echo -e "${DGN}Using Virtual Machine:${CL}"
  echo -e "${DGN}  VM ID: ${BGN}$VM_ID${CL}"
  echo -e "${DGN}  Hostname: ${BGN}$VM_NAME${CL}"
  echo -e "${DGN}  Disk Size: ${BGN}$VM_DISK${CL}GB"
  echo -e "${DGN}  CPU Cores: ${BGN}$VM_CPU${CL}"
  echo -e "${DGN}  RAM: ${BGN}$VM_RAM${CL}MB"
  echo -e "${DGN}  OS: ${BGN}$VM_OS $VM_VERSION${CL}"
  echo -e "${DGN}  Network: ${BGN}$VM_NETWORK${CL}"
  
  if ! (whiptail --backtitle "Proxmox VE Helper Scripts" --title "CONFIRM VM" --yesno "Create ${APP} Virtual Machine with these settings?" 10 60); then
    exit-script
  fi
  
  # Crear la VM
  msg_info "Creating ${APP} VM"
  
  # Descargar imagen de Debian
  wget -q https://cloud.debian.org/images/cloud/bookworm/latest/debian-12-genericcloud-amd64.qcow2 -O /var/lib/vz/template/cache/debian-12-genericcloud-amd64.qcow2
  
  # Crear VM
  qm create $VM_ID \
    --name $VM_NAME \
    --memory $VM_RAM \
    --cores $VM_CPU \
    --net0 virtio,bridge=$VM_BRIDGE \
    --scsihw virtio-scsi-pci \
    --agent enabled=1
  
  # Crear disco
  qm set $VM_ID \
    --scsi0 local-lvm:vm-$VM_ID-disk-0,discard=on,iothread=1,size=${VM_DISK}G
  
  # Importar imagen
  qm set $VM_ID \
    --ide2 local-lvm:cloudinit \
    --boot c --bootdisk scsi0 \
    --serial0 socket --vga serial0
  
  # Configurar cloud-init
  qm set $VM_ID \
    --ciuser admin \
    --cipassword $(openssl rand -base64 12) \
    --ipconfig0 ip=dhcp
  
  # Iniciar VM
  qm start $VM_ID
  msg_ok "Created ${APP} VM"
  
  # Esperar a que la VM esté lista
  msg_info "Waiting for VM to be ready"
  sleep 30
  
  # Instalar MyBox en la VM
  msg_info "Installing ${APP} in VM"
  qm exec $VM_ID -- bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/install/mybox-install.sh)"
  msg_ok "Installed ${APP} in VM"
  
  # Mostrar información de acceso
  VM_IP=$(qm guest exec $VM_ID -- hostname -I | awk '{print $1}')
  echo -e "${GN}✓${CL} ${APP} VM created successfully!"
  echo -e "${GN}✓${CL} VM ID: ${BL}$VM_ID${CL}"
  echo -e "${GN}✓${CL} Hostname: ${BL}$VM_NAME${CL}"
  echo -e "${GN}✓${CL} IP Address: ${BL}$VM_IP${CL}"
  echo -e "${GN}✓${CL} Access URL: ${BL}http://$VM_IP:3000${CL}"
  echo -e "${GN}✓${CL} Default login: ${BL}admin / admin123${CL}"
  echo -e "\n${YW}⚠ Important: Change the default password after first login!${CL}"
}

# Función para crear LXC
function create_lxc() {
  # Verificar que NEXTID está definido
  if [[ -z "$NEXTID" ]]; then
    echo "Error: No se pudo determinar el siguiente ID disponible"
    exit 1
  fi
  
  # Preguntar por el ID del contenedor
  CONTAINER_ID=$(whiptail --backtitle "Proxmox VE Helper Scripts - ${APP}" \
    --title "Container ID" \
    --inputbox "Enter container ID (suggested: $NEXTID):" 10 60 "$NEXTID" 3>&1 1>&2 2>&3)
  
  if [[ $? -ne 0 ]]; then
    echo "User cancelled"
    exit 0
  fi
  
  # Preguntar por el hostname
  HOSTNAME=$(whiptail --backtitle "Proxmox VE Helper Scripts - ${APP}" \
    --title "Hostname" \
    --inputbox "Enter hostname:" 10 60 "mybox" 3>&1 1>&2 2>&3)
  
  if [[ $? -ne 0 ]]; then
    echo "User cancelled"
    exit 0
  fi
  
  # Configuración por defecto para LXC
  CT_TYPE="1"
  PW=""
  CT_ID=$CONTAINER_ID
  HN=$HOSTNAME
  DISK_SIZE="$var_disk"
  CORE_COUNT="$var_cpu"
  RAM_SIZE="$var_ram"
  BRG="vmbr0"
  NET="dhcp"
  GATE=""
  APT_CACHER=""
  APT_CACHER_IP=""
  DISABLEIP6="no"
  MTU=""
  SD=""
  NS=""
  MAC=""
  VLAN=""
  SSH="no"
  VERB="no"
  
  # Mostrar configuración
  echo -e "${DGN}Using Container:${CL}"
  echo -e "${DGN}  Container ID: ${BGN}$CT_ID${CL}"
  echo -e "${DGN}  Hostname: ${BGN}$HN${CL}"
  echo -e "${DGN}  Disk Size: ${BGN}$DISK_SIZE${CL}GB"
  echo -e "${DGN}  CPU Cores: ${BGN}$CORE_COUNT${CL}"
  echo -e "${DGN}  RAM: ${BGN}$RAM_SIZE${CL}MB"
  echo -e "${DGN}  OS: ${BGN}$var_os $var_version${CL}"
  echo -e "${DGN}  Network: ${BGN}$NET${CL}"
  
  if ! (whiptail --backtitle "Proxmox VE Helper Scripts" --title "CONFIRM LXC" --yesno "Create ${APP} Container with these settings?" 10 60); then
    echo "User cancelled"
    exit 0
  fi
  
  # Crear el contenedor manualmente usando pct
  msg_info "Creating ${APP} LXC"
  
  # Descargar plantilla de Debian 12
  if [[ ! -f /var/lib/vz/template/cache/debian-12-standard_*.tar.zst ]]; then
    msg_info "Downloading Debian 12 template"
    wget -q https://github.com/tteck/Proxmox/releases/download/v1/debian-12-standard_12.7-1_amd64.tar.zst \
      -O /var/lib/vz/template/cache/debian-12-standard_12.7-1_amd64.tar.zst
    msg_ok "Downloaded Debian 12 template"
  fi
  
  # Crear contenedor
  pct create $CT_ID /var/lib/vz/template/cache/debian-12-standard_12.7-1_amd64.tar.zst \
    --hostname $HN \
    --memory $RAM_SIZE \
    --cores $CORE_COUNT \
    --disk-size ${DISK_SIZE}G \
    --net0 name=eth0,bridge=$BRG,ip=$NET \
    --unprivileged $CT_TYPE \
    --onboot 1 \
    --start 0
  
  if [[ $? -ne 0 ]]; then
    msg_error "Failed to create container"
    exit 1
  fi
  
  msg_ok "Created ${APP} LXC"
  
  # Iniciar contenedor
  msg_info "Starting container"
  pct start $CT_ID
  msg_ok "Started container"
  
  # Esperar a que el contenedor esté listo
  msg_info "Waiting for container to be ready"
  sleep 10
  
  # Instalar MyBox en el contenedor
  msg_info "Installing ${APP} in container"
  pct exec $CT_ID -- bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/install/mybox-install.sh)"
  msg_ok "Installed ${APP} in container"
  
  # Mostrar información de acceso
  IP=$(pct exec $CT_ID ip a s dev eth0 | awk '/inet / {print $2}' | cut -d/ -f1)
  echo -e "${GN}✓${CL} ${APP} LXC created successfully!"
  echo -e "${GN}✓${CL} Container ID: ${BL}$CT_ID${CL}"
  echo -e "${GN}✓${CL} Hostname: ${BL}$HN${CL}"
  echo -e "${GN}✓${CL} IP Address: ${BL}$IP${CL}"
  echo -e "${GN}✓${CL} Access URL: ${BL}http://$IP:3000${CL}"
  echo -e "${GN}✓${CL} Default login: ${BL}admin / admin123${CL}"
  echo -e "\n${YW}⚠ Important: Change the default password after first login!${CL}"
}

# Función de actualización
function update_script() {
  header_info
  
  # Verificar si estamos en un contenedor o VM
  if command -v pct &>/dev/null && pct status $CTID &>/dev/null; then
    # Estamos en el servidor Proxmox, actualizar LXC
    if [[ ! -d /opt/mybox ]]; then 
      msg_error "No ${APP} Installation Found!"
      exit
    fi
    
    msg_info "Updating ${APP} LXC"
    pct exec $CTID -- bash -c "
      cd /opt/mybox
      git fetch --all
      git reset --hard origin/main
      npm install --production
      systemctl restart mybox
    "
    msg_ok "Updated ${APP} LXC"
    
  elif [[ -d /opt/mybox ]]; then
    # Estamos dentro del contenedor/VM, actualizar aplicación
    msg_info "Updating ${APP} Application"
    cd /opt/mybox
    git fetch --all
    git reset --hard origin/main
    npm install --production
    systemctl restart mybox
    msg_ok "Updated ${APP} Application"
    
  else
    msg_error "No ${APP} Installation Found!"
    exit
  fi
}

# Función principal
function start() {
  if command -v pveversion >/dev/null 2>&1; then
    # Estamos en el servidor Proxmox
    if ! (whiptail --backtitle "Proxmox VE Helper Scripts" --title "${APP} Installation" --yesno "This will create a new ${APP} instance. Proceed?" 10 60); then
      clear
      echo -e "⚠  User exited script \n"
      exit
    fi
    
    # Preguntar si quiere VM o LXC
    ask_vm_or_lxc
    
  else
    # Estamos dentro del contenedor/VM
    if ! (whiptail --backtitle "Proxmox VE Helper Scripts" --title "${APP} Update" --yesno "This will update ${APP}. Proceed?" 10 60); then
      clear
      echo -e "⚠  User exited script \n"
      exit
    fi
    
    update_script
  fi
}

# Ejecutar función principal
start

msg_ok "Completed Successfully!\n"
