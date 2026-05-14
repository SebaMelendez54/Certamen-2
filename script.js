document.getElementById('btnCalcular').addEventListener('click', function() {
    const errorDiv = document.getElementById('error-message');
    const resultadoDiv = document.getElementById('resultado');
    errorDiv.style.display = "none";
    errorDiv.innerHTML = "";
    
    const cliente = document.getElementById('cliente').value.trim();
    const presupuestoTotal = parseFloat(document.getElementById('presupuestoTotal').value);
    
    const rows = document.querySelectorAll('.canal-row');
    let canalesData = [];
    let errores = [];

    if (!cliente) errores.push("El nombre del cliente no puede estar vacío.");
    if (isNaN(presupuestoTotal) || presupuestoTotal <= 0) {
        errores.push("El presupuesto total debe ser un número mayor que 0.");
    }

    let sumaPorcentajes = 0;

    rows.forEach((row, index) => {
        const nombre = row.querySelector('.canal-nombre').value.trim();
        const porcentaje = parseFloat(row.querySelector('.canal-porcentaje').value);
        const cpc = parseFloat(row.querySelector('.canal-cpc').value);
        const n = index + 1;

        if (!nombre) errores.push(`El nombre del canal ${n} debe estar lleno.`);
        
        if (isNaN(porcentaje) || porcentaje < 0 || porcentaje > 100) {
            errores.push(`El % del canal ${n} debe estar entre 0 y 100.`);
        } else {
            sumaPorcentajes += porcentaje;
        }

        if (isNaN(cpc) || cpc <= 0) {
            errores.push(`El CPC del canal ${n} debe ser mayor que 0.`);
        }

        canalesData.push({ nombre, porcentaje, cpc });
    });

    if (sumaPorcentajes !== 100 && errores.length === 0) {
        errores.push(`Los porcentajes deben sumar 100% (actual: ${sumaPorcentajes}%).`);
    }

    if (errores.length > 0) {
        errorDiv.innerHTML = errores.join('<br>');
        errorDiv.style.display = "block";
        resultadoDiv.style.display = "none";
        return;
    }

    procesarCalculos(cliente, presupuestoTotal, canalesData);
});

function procesarCalculos(cliente, totalPpto, canales) {
    const resultadoDiv = document.getElementById('resultado');
    let totalClicsMes = 0;
    
    canales.forEach(c => {
        c.monto = totalPpto * (c.porcentaje / 100);
        c.clics = c.monto / c.cpc;
        totalClicsMes += c.clics;
    });

    let maxClics = Math.max(...canales.map(c => c.clics));

    let html = `<h3>Resultados para: ${cliente}</h3>`;
    html += `<p><strong>Total clics estimados:</strong> ${Math.round(totalClicsMes)}</p>`;

    canales.forEach(c => {
        const porcClics = (c.clics / totalClicsMes) * 100;
        const categoria = obtenerCategoria(porcClics);
        const esDestacado = c.clics === maxClics ? 'destacado' : '';
        
        const montoFormateado = new Intl.NumberFormat('es-CL', {
            style: 'currency',
            currency: 'CLP',
            maximumFractionDigits: 0
        }).format(c.monto);

        html += `
            <div class="canal-card ${esDestacado}">
                <div>
                    <strong>${c.nombre}</strong> <br>
                    <small>Inversión: ${montoFormateado}</small>
                </div>
                <div style="text-align: right;">
                    <strong>${Math.round(c.clics)} Clics</strong> <br>
                    <span class="categoria-tag">${categoria}</span>
                </div>
            </div>
        `;
    });

    resultadoDiv.innerHTML = html;
    resultadoDiv.style.display = "block";
}

function obtenerCategoria(porcentaje) {
    if (porcentaje > 50) return "Canal Estrella";
    if (porcentaje >= 20) return "Canal Principal";
    if (porcentaje >= 10) return "Canal Secundario";
    return "Canal Marginal";
}