    export function formatName(user: { name: string; lastName: string }): string {
        // Obtener el primer nombre (todo hasta el primer espacio)
        const firstName = user.name.split(' ')[0];
        
        // Procesar el apellido
        const lastName = user.lastName;
        
        // Verificar si el apellido comienza con prefijos especiales
        const specialPrefixes = ['de ', 'de la ', 'del ', 'de los ', 'de las ', 'van ', 'von '];
        
        // Buscar si el apellido completo comienza con algún prefijo especial
        const matchingPrefix = specialPrefixes.find(prefix => 
            lastName.toLowerCase().startsWith(prefix)
        );
        
        let formattedLastName: string;
        
        if (matchingPrefix) {
            // Si tiene prefijo, tomamos el prefijo + la siguiente palabra
            const restOfLastName = lastName.slice(matchingPrefix.length);
            const nextWord = restOfLastName.split(' ')[0];
            formattedLastName = matchingPrefix + nextWord;
        } else {
            // Si no tiene prefijo, tomamos la primera palabra
            formattedLastName = lastName.split(' ')[0];
        }
        
        return `${firstName} ${formattedLastName}`;
    }