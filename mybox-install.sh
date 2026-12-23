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
variables
color

# Desactivar el modo estricto de catch_errors que causa problemas con variables no definidas
# catch_errors - comentado para evitar errores con SPINNER_PID y running

# Función para mostrar el resumen de la configuración
function echo_default {
  echo -e "${DGN}Using Configuration:${CL}"
  echo -e "${DGN}  Distribution: ${BGN}$var_os $var_version${CL}"
  echo -e "${DGN}  Container Type: ${BGN}$([[ $CT_TYPE == "1" ]] && echo "Unprivileged" || echo "Privileged")${CL}"
  echo -e "${DGN}  Container ID: ${BGN}$CT_ID${CL}"
  echo -e "${DGN}  Hostname: ${BGN}$HN${CL}"
  echo -e "${DGN}  Disk Size: ${BGN}$DISK_SIZE${CL}GB"
  echo -e "${DGN}  CPU Cores: ${BGN}$CORE_COUNT${CL}"
  echo -e "${DGN}  RAM: ${BGN}$RAM_SIZE${CL}MB"
  echo -e "${DGN}  Bridge: ${BGN}$BRG${CL}"
  echo -e "${DGN}  IP Address: ${BGN}$NET${CL}"
  if [[ ! -z "$GATE" ]]; then
    echo -e "${DGN}  Gateway: ${BGN}${GATE#,gw=}${CL}"
  fi
  echo -e "${DGN}  Root Password: ${BGN}$([[ -z "$PW" ]] && echo "Automatic Login" || echo "Set")${CL}"
  echo -e "${DGN}  SSH Access: ${BGN}$SSH${CL}"
  echo
}

# Función para mostrar configuración por defecto
function default_settings() {
  CT_TYPE="1"
  PW=""
  CT_ID=$NEXTID
  HN=$NSAPP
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
  echo_default
}

# Función para configuración avanzada
function advanced_settings() {
  whiptail --backtitle "Proxmox VE Helper Scripts" --msgbox --title "Here is an instructional tip:" "To make a selection, use the Spacebar." 8 58
  whiptail --backtitle "Proxmox VE Helper Scripts" --msgbox --title "Default distribution for $APP" "${var_os} ${var_version} \n \nIf the default Linux distribution is not adhered to, script support will be discontinued. \n" 10 58
  
  # Preguntar por distribución
  if [ "$var_os" != "alpine" ]; then
    var_os=""
    while [ -z "$var_os" ]; do
      if var_os=$(whiptail --backtitle "Proxmox VE Helper Scripts" --title "DISTRIBUTION" --radiolist "Choose Distribution:" 10 58 2 \
        "debian" "" OFF \
        "ubuntu" "" OFF \
        3>&1 1>&2 2>&3); then
        if [ -n "$var_os" ]; then
          echo -e "${DGN}Using Distribution: ${BGN}$var_os${CL}"
        fi
      else
        exit-script
      fi
    done
  fi

  # Preguntar por versión de Debian
  if [ "$var_os" == "debian" ]; then
    var_version=""
    while [ -z "$var_version" ]; do
      if var_version=$(whiptail --backtitle "Proxmox VE Helper Scripts" --title "DEBIAN VERSION" --radiolist "Choose Version" 10 58 2 \
        "11" "Bullseye" OFF \
        "12" "Bookworm" OFF \
        3>&1 1>&2 2>&3); then
        if [ -n "$var_version" ]; then
          echo -e "${DGN}Using $var_os Version: ${BGN}$var_version${CL}"
        fi
      else
        exit-script
      fi
    done
  fi

  # Preguntar por versión de Ubuntu
  if [ "$var_os" == "ubuntu" ]; then
    var_version=""
    while [ -z "$var_version" ]; do
      if var_version=$(whiptail --backtitle "Proxmox VE Helper Scripts" --title "UBUNTU VERSION" --radiolist "Choose Version" 10 58 3 \
        "20.04" "Focal" OFF \
        "22.04" "Jammy" OFF \
        "24.04" "Noble" OFF \
        3>&1 1>&2 2>&3); then
        if [ -n "$var_version" ]; then
          echo -e "${DGN}Using $var_os Version: ${BGN}$var_version${CL}"
        fi
      else
        exit-script
      fi
    done
  fi

  # Preguntar por tipo de contenedor
  CT_TYPE=""
  while [ -z "$CT_TYPE" ]; do
    if CT_TYPE=$(whiptail --backtitle "Proxmox VE Helper Scripts" --title "CONTAINER TYPE" --radiolist "Choose Type" 10 58 2 \
      "1" "Unprivileged" OFF \
      "0" "Privileged" OFF \
      3>&1 1>&2 2>&3); then
      if [ -n "$CT_TYPE" ]; then
        echo -e "${DGN}Using Container Type: ${BGN}$CT_TYPE${CL}"
      fi
    else
      exit-script
    fi
  done

  # Preguntar por contraseña root
  while true; do
    if PW1=$(whiptail --backtitle "Proxmox VE Helper Scripts" --passwordbox "\nSet Root Password (needed for root ssh access)" 9 58 --title "PASSWORD (leave blank for automatic login)" 3>&1 1>&2 2>&3); then
      if [[ ! -z "$PW1" ]]; then
        if [[ "$PW1" == *" "* ]]; then
          whiptail --msgbox "Password cannot contain spaces. Please try again." 8 58
        elif [ ${#PW1} -lt 5 ]; then
          whiptail --msgbox "Password must be at least 5 characters long. Please try again." 8 58
        else
          if PW2=$(whiptail --backtitle "Proxmox VE Helper Scripts" --passwordbox "\nVerify Root Password" 9 58 --title "PASSWORD VERIFICATION" 3>&1 1>&2 2>&3); then
            if [[ "$PW1" == "$PW2" ]]; then
              PW="-password $PW1"
              echo -e "${DGN}Using Root Password: ${BGN}********${CL}"
              break
            else
              whiptail --msgbox "Passwords do not match. Please try again." 8 58
            fi
          else
            exit-script
          fi
        fi
      else
        PW1="Automatic Login"
        PW=""
        echo -e "${DGN}Using Root Password: ${BGN}$PW1${CL}"
        break
      fi
    else
      exit-script
    fi
  done

  # Preguntar por ID del contenedor
  if CT_ID=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Set Container ID" 8 58 $NEXTID --title "CONTAINER ID" 3>&1 1>&2 2>&3); then
    if [ -z "$CT_ID" ]; then
      CT_ID="$NEXTID"
      echo -e "${DGN}Using Container ID: ${BGN}$CT_ID${CL}"
    else
      echo -e "${DGN}Container ID: ${BGN}$CT_ID${CL}"
    fi
  else
    exit
  fi

  # Preguntar por hostname
  if CT_NAME=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Set Hostname" 8 58 $NSAPP --title "HOSTNAME" 3>&1 1>&2 2>&3); then
    if [ -z "$CT_NAME" ]; then
      HN="$NSAPP"
    else
      HN=$(echo ${CT_NAME,,} | tr -d ' ')
    fi
    echo -e "${DGN}Using Hostname: ${BGN}$HN${CL}"
  else
    exit-script
  fi

  # Preguntar por tamaño de disco
  if DISK_SIZE=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Set Disk Size in GB" 8 58 $var_disk --title "DISK SIZE" 3>&1 1>&2 2>&3); then
    if [ -z "$DISK_SIZE" ]; then
      DISK_SIZE="$var_disk"
      echo -e "${DGN}Using Disk Size: ${BGN}$DISK_SIZE${CL}"
    else
      if ! [[ $DISK_SIZE =~ $INTEGER ]]; then
        echo -e "${RD}⚠ DISK SIZE MUST BE AN INTEGER NUMBER!${CL}"
        advanced_settings
      fi
      echo -e "${DGN}Using Disk Size: ${BGN}$DISK_SIZE${CL}"
    fi
  else
    exit-script
  fi

  # Preguntar por núcleos CPU
  if CORE_COUNT=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Allocate CPU Cores" 8 58 $var_cpu --title "CORE COUNT" 3>&1 1>&2 2>&3); then
    if [ -z "$CORE_COUNT" ]; then
      CORE_COUNT="$var_cpu"
      echo -e "${DGN}Allocated Cores: ${BGN}$CORE_COUNT${CL}"
    else
      echo -e "${DGN}Allocated Cores: ${BGN}$CORE_COUNT${CL}"
    fi
  else
    exit-script
  fi

  # Preguntar por RAM
  if RAM_SIZE=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Allocate RAM in MiB" 8 58 $var_ram --title "RAM" 3>&1 1>&2 2>&3); then
    if [ -z "$RAM_SIZE" ]; then
      RAM_SIZE="$var_ram"
      echo -e "${DGN}Allocated RAM: ${BGN}$RAM_SIZE${CL}"
    else
      echo -e "${DGN}Allocated RAM: ${BGN}$RAM_SIZE${CL}"
    fi
  else
    exit-script
  fi

  # Preguntar por bridge
  if BRG=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Set a Bridge" 8 58 vmbr0 --title "BRIDGE" 3>&1 1>&2 2>&3); then
    if [ -z "$BRG" ]; then
      BRG="vmbr0"
      echo -e "${DGN}Using Bridge: ${BGN}$BRG${CL}"
    else
      echo -e "${DGN}Using Bridge: ${BGN}$BRG${CL}"
    fi
  else
    exit-script
  fi

  # Preguntar por IP address
  while true; do
    NET=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Set a Static IPv4 CIDR Address (/24)" 8 58 dhcp --title "IP ADDRESS" 3>&1 1>&2 2>&3)
    exit_status=$?
    if [ $exit_status -eq 0 ]; then
      if [ "$NET" = "dhcp" ]; then
        echo -e "${DGN}Using IP Address: ${BGN}$NET${CL}"
        break
      else
        if [[ "$NET" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}/([0-9]|[1-2][0-9]|3[0-2])$ ]]; then
          echo -e "${DGN}Using IP Address: ${BGN}$NET${CL}"
          break
        else
          whiptail --backtitle "Proxmox VE Helper Scripts" --msgbox "$NET is an invalid IPv4 CIDR address. Please enter a valid IPv4 CIDR address or 'dhcp'" 8 58
        fi
      fi
    else
      exit-script
    fi
  done

  # Preguntar por gateway si no es DHCP
  if [ "$NET" != "dhcp" ]; then
    while true; do
      GATE1=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Enter gateway IP address" 8 58 --title "Gateway IP" 3>&1 1>&2 2>&3)
      if [ -z "$GATE1" ]; then
        whiptail --backtitle "Proxmox VE Helper Scripts" --msgbox "Gateway IP address cannot be empty" 8 58
      elif [[ ! "$GATE1" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]]; then
        whiptail --backtitle "Proxmox VE Helper Scripts" --msgbox "Invalid IP address format" 8 58
      else
        GATE=",gw=$GATE1"
        echo -e "${DGN}Using Gateway IP Address: ${BGN}$GATE1${CL}"
        break
      fi
    done
  else
    GATE=""
    echo -e "${DGN}Using Gateway IP Address: ${BGN}Default${CL}"
  fi

  # Preguntar por APT-Cacher
  if APT_CACHER_IP=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Set APT-Cacher IP (leave blank for default)" 8 58 --title "APT-Cacher IP" 3>&1 1>&2 2>&3); then
    APT_CACHER="${APT_CACHER_IP:+yes}"
    echo -e "${DGN}Using APT-Cacher IP Address: ${BGN}${APT_CACHER_IP:-Default}${CL}"
  else
    exit-script
  fi

  # Preguntar por IPv6
  if (whiptail --backtitle "Proxmox VE Helper Scripts" --defaultno --title "IPv6" --yesno "Disable IPv6?" 10 58); then
    DISABLEIP6="yes"
  else
    DISABLEIP6="no"
  fi
  echo -e "${DGN}Disable IPv6: ${BGN}$DISABLEIP6${CL}"

  # Preguntar por MTU
  if MTU1=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Set Interface MTU Size (leave blank for default)" 8 58 --title "MTU SIZE" 3>&1 1>&2 2>&3); then
    if [ -z $MTU1 ]; then
      MTU1="Default"
      MTU=""
    else
      MTU=",mtu=$MTU1"
    fi
    echo -e "${DGN}Using Interface MTU Size: ${BGN}$MTU1${CL}"
  else
    exit-script
  fi

  # Preguntar por DNS Search Domain
  if SD=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Set a DNS Search Domain (leave blank for HOST)" 8 58 --title "DNS Search Domain" 3>&1 1>&2 2>&3); then
    if [ -z $SD ]; then
      SX=Host
      SD=""
    else
      SX=$SD
      SD="-searchdomain=$SD"
    fi
    echo -e "${DGN}Using DNS Search Domain: ${BGN}$SX${CL}"
  else
    exit-script
  fi

  # Preguntar por DNS Server IP
  if NX=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Set a DNS Server IP (leave blank for HOST)" 8 58 --title "DNS SERVER IP" 3>&1 1>&2 2>&3); then
    if [ -z $NX ]; then
      NX=Host
      NS=""
    else
      NS="-nameserver=$NX"
    fi
    echo -e "${DGN}Using DNS Server IP Address: ${BGN}$NX${CL}"
  else
    exit-script
  fi

  # Preguntar por MAC Address
  if MAC1=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Set a MAC Address(leave blank for default)" 8 58 --title "MAC ADDRESS" 3>&1 1>&2 2>&3); then
    if [ -z $MAC1 ]; then
      MAC1="Default"
      MAC=""
    else
      MAC=",hwaddr=$MAC1"
      echo -e "${DGN}Using MAC Address: ${BGN}$MAC1${CL}"
    fi
  else
    exit-script
  fi

  # Preguntar por VLAN
  if VLAN1=$(whiptail --backtitle "Proxmox VE Helper Scripts" --inputbox "Set a Vlan(leave blank for default)" 8 58 --title "VLAN" 3>&1 1>&2 2>&3); then
    if [ -z $VLAN1 ]; then
      VLAN1="Default"
      VLAN=""
    else
      VLAN=",tag=$VLAN1"
    fi
    echo -e "${DGN}Using Vlan: ${BGN}$VLAN1${CL}"
  else
    exit-script
  fi

  # Preguntar por SSH access
  if [[ "$PW" == -password* ]]; then
    if (whiptail --backtitle "Proxmox VE Helper Scripts" --defaultno --title "SSH ACCESS" --yesno "Enable Root SSH Access?" 10 58); then
      SSH="yes"
    else
      SSH="no"
    fi
    echo -e "${DGN}Enable Root SSH Access: ${BGN}$SSH${CL}"
  else
    SSH="no"
    echo -e "${DGN}Enable Root SSH Access: ${BGN}$SSH${CL}"
  fi

  # Preguntar por verbose mode
  if (whiptail --backtitle "Proxmox VE Helper Scripts" --defaultno --title "VERBOSE MODE" --yesno "Enable Verbose Mode?" 10 58); then
    VERB="yes"
  else
    VERB="no"
  fi
  echo -e "${DGN}Enable Verbose Mode: ${BGN}$VERB${CL}"

  if (whiptail --backtitle "Proxmox VE Helper Scripts" --title "ADVANCED SETTINGS COMPLETE" --yesno "Ready to create ${APP} LXC?" 10 58); then
    echo -e "${RD}Creating a ${APP} LXC using the above advanced settings${CL}"
  else
    clear
    header_info
    echo -e "${RD}Using Advanced Settings${CL}"
    advanced_settings
  fi
}

# Función para calcular el siguiente ID disponible
function get_nextid() {
  local max_id=0
  
  # Obtener IDs de contenedores LXC
  if command -v pct >/dev/null 2>&1; then
    local lxc_ids=$(pct list 2>/dev/null | tail -n +2 | awk '{print $1}' | grep -E '^[0-9]+$' || true)
    if [[ -n "$lxc_ids" ]]; then
      local max_lxc=$(echo "$lxc_ids" | sort -nr | head -n1)
      if [[ "$max_lxc" -gt "$max_id" ]]; then
        max_id=$max_lxc
      fi
    fi
  fi
  
  # Obtener IDs de máquinas virtuales
  if command -v qm >/dev/null 2>&1; then
    local vm_ids=$(qm list 2>/dev/null | tail -n +2 | awk '{print $1}' | grep -E '^[0-9]+$' || true)
    if [[ -n "$vm_ids" ]]; then
      local max_vm=$(echo "$vm_ids" | sort -nr | head -n1)
      if [[ "$max_vm" -gt "$max_id" ]]; then
        max_id=$max_vm
      fi
    fi
  fi
  
  # Calcular siguiente ID (mínimo 100)
  if [[ "$max_id" -lt 100 ]]; then
    NEXTID=100
  else
    NEXTID=$((max_id + 1))
  fi
  
  echo "$NEXTID"
}

# Función para preguntar si quiere VM o LXC
function ask_vm_or_lxc() {
  if whiptail --backtitle "Proxmox VE Helper Scripts" --title "${APP} Installation" --yesno "Would you like to create a Virtual Machine (VM) or a Container (LXC)?\n\nYES = Virtual Machine (VM)\nNO = Container (LXC)" 12 70; then
    # VM seleccionada
    CREATE_VM="yes"
  else
    # LXC seleccionado
    CREATE_VM="no"
  fi
}

# Función para crear VM
function create_vm() {
  msg_info "Creating Virtual Machine"
  
  # Si SD está vacío, usar local-lvm por defecto
  if [[ -z "$SD" ]]; then
    SD="local-lvm"
  fi
  
  # Crear la VM usando qm
  qm create $CT_ID --name $HN --memory $RAM_SIZE --cores $CORE_COUNT \
    --net0 virtio,bridge=$BRG${MAC}${VLAN} --scsihw virtio-scsi-pci --ostype l26
  
  # Añadir disco
  qm set $CT_ID --scsi0 ${SD}:${DISK_SIZE},discard=on,ssd=1
  
  # Configurar cloud-init
  cat > /tmp/cloud-init-${CT_ID}.txt << EOF
#cloud-config
hostname: $HN
users:
  - default
  - name: admin
    passwd: \$(openssl passwd -6 admin123)
    groups: [sudo, admin]
    shell: /bin/bash
    sudo: ALL=(ALL) NOPASSWD:ALL
ssh_pwauth: true
runcmd:
  - apt-get update
  - apt-get install -y curl wget git
EOF
  
  qm set $CT_ID --ide2 $SD:cloudinit
  qm set $CT_ID --citype nocloud --ipconfig0 ip=$NET${GATE} --ciuser admin --cipassword admin123
  qm set $CT_ID --agent enabled=1
  qm set $CT_ID --cicustom "user=local:snippets/cloud-init-${CT_ID}.txt"
  
  # Iniciar la VM
  qm start $CT_ID
  
  msg_ok "Created Virtual Machine"
  
  # Esperar a que la VM esté lista
  msg_info "Waiting for VM to be ready"
  sleep 30
  
  # Instalar MyBox en la VM
  msg_info "Installing ${APP} in VM"
  qm guest exec $CT_ID -- bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/install/mybox-install.sh)"
  msg_ok "Installed ${APP} in VM"
  
  # Mostrar información de acceso
  VM_IP=$(qm guest exec $CT_ID -- hostname -I | awk '{print $1}')
  echo -e "${GN}✓${CL} ${APP} VM created successfully!"
  echo -e "${GN}✓${CL} VM ID: ${BL}$CT_ID${CL}"
  echo -e "${GN}✓${CL} Hostname: ${BL}$HN${CL}"
  echo -e "${GN}✓${CL} IP Address: ${BL}$VM_IP${CL}"
  echo -e "${GN}✓${CL} Access URL: ${BL}http://$VM_IP:3000${CL}"
  echo -e "${GN}✓${CL} Default login: ${BL}admin / admin123${CL}"
  echo -e "\n${YW}⚠ Important: Change the default password after first login!${CL}"
}

# Función para crear LXC
function create_lxc() {
  msg_info "Creating Container"
  
  # Si SD está vacío, usar local-lvm por defecto
  if [[ -z "$SD" ]]; then
    SD="local-lvm"
  fi
  
  # Descargar plantilla si no existe
  TEMPLATE="/var/lib/vz/template/cache/${var_os}-${var_version}-standard_12.7-1_amd64.tar.zst"
  if [[ ! -f "$TEMPLATE" ]]; then
    msg_info "Downloading ${var_os} ${var_version} template"
    wget -q "https://github.com/tteck/Proxmox/releases/download/v1/${var_os}-${var_version}-standard_12.7-1_amd64.tar.zst" \
      -O "$TEMPLATE"
    msg_ok "Downloaded ${var_os} ${var_version} template"
  fi
  
  # Crear el contenedor
  pct create $CT_ID "$TEMPLATE" \
    --hostname $HN \
    --unprivileged $CT_TYPE \
    --cores $CORE_COUNT \
    --memory $RAM_SIZE \
    --swap 512 \
    --rootfs ${SD}:${DISK_SIZE} \
    --net0 name=eth0,bridge=$BRG,ip=$NET${GATE}${MTU}${MAC}${VLAN} \
    --onboot 1 \
    --features nesting=1 \
    $PW
  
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

# Función para buscar instalaciones existentes de MyBox
function find_existing_installations() {
  local installations=()
  
  # Buscar contenedores LXC con MyBox instalado
  if command -v pct >/dev/null 2>&1; then
    # Formato: VMID Status Lock Name (columnas 1,2,3,4+)
    while IFS= read -r line; do
      if [[ -n "$line" ]]; then
        local ctid=$(echo "$line" | awk '{print $1}')
        local status=$(echo "$line" | awk '{print $2}')
        local ctname=""
        
        # Extraer el nombre (desde la columna 4 en adelante)
        local fields=($line)
        if [[ ${#fields[@]} -ge 4 ]]; then
          ctname="${fields[3]}"
          # Si hay más campos, unirlos (por si el nombre tiene espacios)
          for ((i=4; i<${#fields[@]}; i++)); do
            ctname="$ctname ${fields[$i]}"
          done
        fi
        
        # Verificar si tiene /opt/mybox
        if pct exec "$ctid" -- test -d /opt/mybox 2>/dev/null; then
          installations+=("LXC:${ctid}:${ctname}")
        fi
      fi
    done < <(pct list 2>/dev/null | tail -n +2)
  fi
  
  # Buscar VMs con MyBox instalado
  if command -v qm >/dev/null 2>&1; then
    # Formato: VMID Name State (columnas 1,2,3)
    while IFS= read -r line; do
      if [[ -n "$line" ]]; then
        local vmid=$(echo "$line" | awk '{print $1}')
        local vmname=$(echo "$line" | awk '{print $2}')
        
        # Verificar si tiene /opt/mybox (usando qm guest exec)
        if qm guest exec "$vmid" -- test -d /opt/mybox 2>/dev/null; then
          installations+=("VM:${vmid}:${vmname}")
        fi
      fi
    done < <(qm list 2>/dev/null | tail -n +2)
  fi
  
  # Imprimir una instalación por línea
  printf '%s\n' "${installations[@]}"
}

# Función para actualizar instalación existente
function update_existing() {
  local inst_type=$1
  local inst_id=$2
  local inst_name=$3
  
  header_info
  echo -e "${BL}Updating ${APP} on ${inst_type} ID: ${inst_id} (${inst_name})${CL}\n"
  
  if [[ "$inst_type" == "LXC" ]]; then
    # Actualizar LXC
    msg_info "Updating ${APP} in LXC ${inst_id}"
    pct exec "$inst_id" -- bash -c "
      set -e
      cd /opt/mybox
      
      # Configurar git safe.directory siempre (por si hay problemas de permisos)
      git config --global --add safe.directory /opt/mybox 2>/dev/null || true
      
      echo '📥 Obteniendo cambios de GitHub...'
      git fetch --all || { echo '❌ Error al obtener cambios'; exit 1; }
      
      echo '🔄 Actualizando al último commit...'
      git reset --hard origin/main || { echo '❌ Error al actualizar'; exit 1; }
      
      echo '📦 Instalando dependencias...'
      npm install --production || { echo '❌ Error al instalar dependencias'; exit 1; }
      
      echo '🔄 Reiniciando servicio...'
      systemctl restart mybox || { echo '❌ Error al reiniciar servicio'; exit 1; }
      
      echo '✅ Verificando versión...'
      version=\$(cat package.json | grep '\"version\"' | head -1 | sed 's/.*: \"\([^\"]*\)\".*/\1/')
      echo '📋 Versión actual: '\$version
      
      echo '📊 Estado del servicio:'
      systemctl status mybox --no-pager -l | head -10
    "
    msg_ok "Updated ${APP} in LXC ${inst_id}"
  else
    # Actualizar VM
    msg_info "Updating ${APP} in VM ${inst_id}"
    qm guest exec "$inst_id" -- bash -c "
      set -e
      cd /opt/mybox
      
      # Configurar git safe.directory siempre (por si hay problemas de permisos)
      git config --global --add safe.directory /opt/mybox 2>/dev/null || true
      
      echo '📥 Obteniendo cambios de GitHub...'
      git fetch --all || { echo '❌ Error al obtener cambios'; exit 1; }
      
      echo '🔄 Actualizando al último commit...'
      git reset --hard origin/main || { echo '❌ Error al actualizar'; exit 1; }
      
      echo '📦 Instalando dependencias...'
      npm install --production || { echo '❌ Error al instalar dependencias'; exit 1; }
      
      echo '🔄 Reiniciando servicio...'
      systemctl restart mybox || { echo '❌ Error al reiniciar servicio'; exit 1; }
      
      echo '✅ Verificando versión...'
      version=\$(cat package.json | grep '\"version\"' | head -1 | sed 's/.*: \"\([^\"]*\)\".*/\1/')
      echo '📋 Versión actual: '\$version
      
      echo '📊 Estado del servicio:'
      systemctl status mybox --no-pager -l | head -10
    "
    msg_ok "Updated ${APP} in VM ${inst_id}"
  fi
  
  # Mostrar información de acceso
  local ip=""
  if [[ "$inst_type" == "LXC" ]]; then
    ip=$(pct exec "$inst_id" -- hostname -I 2>/dev/null | awk '{print $1}')
  else
    ip=$(qm guest exec "$inst_id" -- hostname -I 2>/dev/null | awk '{print $1}')
  fi
  
  echo
  echo -e "${GN}✓${CL} ${APP} updated successfully!"
  echo -e "${GN}✓${CL} ${inst_type} ID: ${BL}${inst_id}${CL}"
  echo -e "${GN}✓${CL} Hostname: ${BL}${inst_name}${CL}"
  if [[ -n "$ip" ]]; then
    echo -e "${GN}✓${CL} IP Address: ${BL}${ip}${CL}"
    echo -e "${GN}✓${CL} Access URL: ${BL}http://${ip}:3000${CL}"
  fi
  echo
}

# Función principal
function start() {
  if command -v pveversion >/dev/null 2>&1; then
    # Estamos en el servidor Proxmox
    
    # Buscar instalaciones existentes
    local existing=$(find_existing_installations)
    
    if [[ -n "$existing" ]]; then
      # Hay instalaciones existentes, preguntar si quiere actualizar o crear nueva
      if whiptail --backtitle "Proxmox VE Helper Scripts" --title "${APP} Detection" --yesno "Se detectaron instalaciones existentes de ${APP}.\n\n¿Deseas actualizar una instalación existente?\n\nYES = Actualizar instalación existente\nNO = Crear nueva instalación" 12 70; then
        # Quiere actualizar
        
        # Crear menú para seleccionar instalación
        local menu_options=()
        while IFS= read -r line; do
          if [[ -n "$line" ]]; then
            IFS=: read -r type id name <<< "$line"
            if [[ -n "$type" ]]; then
              # Usar el ID como nombre si el nombre está vacío
              local display_name="${name:-Contenedor $id}"
              menu_options+=("$id" "$display_name ($type)" OFF)
            fi
          fi
        done < <(echo "$existing")
        
        if [[ ${#menu_options[@]} -eq 0 ]]; then
          msg_error "No installations found!"
          exit 1
        fi
        
        # Mostrar menú de selección
        local selection=$(whiptail --backtitle "Proxmox VE Helper Scripts" --title "Select Installation to Update" --radiolist "Choose ${APP} installation:" 15 70 5 "${menu_options[@]}" 3>&1 1>&2 2>&3)
        
        if [[ $? -ne 0 ]]; then
          clear
          echo -e "⚠  User exited script \n"
          exit
        fi
        
        # Encontrar la instalación seleccionada
        while IFS= read -r line; do
          if [[ -n "$line" ]]; then
            IFS=: read -r type id name <<< "$line"
            if [[ "$id" == "$selection" ]]; then
              update_existing "$type" "$id" "$name"
              return
            fi
          fi
        done < <(echo "$existing")
        
        msg_error "Installation not found!"
        exit 1
      else
        # Quiere crear nueva instalación
        echo -e "${BL}Creating new ${APP} installation...${CL}\n"
      fi
    else
      # No hay instalaciones existentes, crear nueva
      echo -e "${BL}Creating new ${APP} installation...${CL}\n"
    fi
    
    # Confirmación para crear nueva instalación
    if ! (whiptail --backtitle "Proxmox VE Helper Scripts" --title "${APP} Installation" --yesno "This will create a new ${APP} instance. Proceed?" 10 60); then
      clear
      echo -e "⚠  User exited script \n"
      exit
    fi
    
    # Calcular NEXTID antes de cualquier uso
    NEXTID=$(get_nextid)
    
    # Preguntar si quiere VM o LXC
    ask_vm_or_lxc
    
    # Mostrar configuración y preguntar por advanced settings
    if (whiptail --backtitle "Proxmox VE Helper Scripts" --title "Configuration" --yesno "Use Default Settings?" 8 58); then
      default_settings
    else
      advanced_settings
    fi
    
    # Crear VM o LXC según la elección
    if [[ "$CREATE_VM" == "yes" ]]; then
      create_vm
    else
      create_lxc
    fi
    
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