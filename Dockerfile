FROM nginx:alpine

# Copie du contenu généré par Hugo dans le dossier racine de Nginx
COPY ./ /usr/share/nginx/html

# Démarrage de Nginx
CMD ["nginx", "-g", "daemon off;"]