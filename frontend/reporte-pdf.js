// frontend/reporte-pdf.js - Funciones para generar PDFs con formato de cuenta

async function generarReporteColaboradorPDF() {
    const colaborador = JSON.parse(localStorage.getItem('user') || '{}');
    
    try {
        const response = await fetch(`${API_URL}/api/resumen-colaborador-pago/${colaborador.id_prof}`);
        const data = await response.json();
        
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Encabezado
        doc.setFontSize(20);
        doc.setTextColor(44, 24, 16);
        doc.text('BellaSpa', 105, 20, { align: 'center' });
        
        doc.setFontSize(14);
        doc.setTextColor(100, 100, 100);
        doc.text('REPORTE DE PAGO - COLABORADOR', 105, 30, { align: 'center' });
        
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.text(`Colaborador: ${colaborador.nom_prof || colaborador.usuario}`, 14, 45);
        doc.text(`Período: ${data.fecha_desde} al ${data.fecha_hasta}`, 14, 52);
        doc.text(`Fecha de emisión: ${new Date().toLocaleString('es-CO')}`, 14, 59);
        
        // Línea separadora
        doc.line(14, 65, 200, 65);
        
        // Tabla de clientes atendidos
        doc.setFontSize(12);
        doc.setTextColor(44, 24, 16);
        doc.text('📋 CLIENTES ATENDIDOS', 14, 75);
        
        if (data.clientes.length === 0) {
            doc.setTextColor(255, 0, 0);
            doc.text('No hay clientes atendidos en los últimos 15 días', 14, 85);
        } else {
            const tableBody = data.clientes.map(c => [
                c.num_cita,
                c.nom_clie,
                c.tel_clie,
                c.nombre_servicio,
                new Date(c.fecha).toLocaleDateString('es-CO'),
                `$${c.precio.toLocaleString('es-CO')}`
            ]);
            
            doc.autoTable({
                startY: 80,
                head: [['N° Cita', 'Cliente', 'Teléfono', 'Servicio', 'Fecha', 'Valor']],
                body: tableBody,
                theme: 'striped',
                headStyles: { fillColor: [44, 24, 16], textColor: [255, 255, 255] },
                columnStyles: {
                    0: { cellWidth: 20 },
                    1: { cellWidth: 35 },
                    2: { cellWidth: 25 },
                    3: { cellWidth: 40 },
                    4: { cellWidth: 25 },
                    5: { cellWidth: 25 }
                }
            });
            
            let finalY = doc.lastAutoTable.finalY + 10;
            
            // Resumen de pagos
            doc.setFontSize(12);
            doc.setTextColor(44, 24, 16);
            doc.text('💰 RESUMEN DE PAGO', 14, finalY);
            finalY += 10;
            
            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0);
            
            doc.text(`Total de servicios realizados: $${data.total_servicios.toLocaleString('es-CO')}`, 20, finalY);
            finalY += 8;
            doc.text(`(-) 10% Administración: $${data.ganancia_administracion.toLocaleString('es-CO')}`, 20, finalY);
            finalY += 8;
            
            doc.setFontSize(12);
            doc.setTextColor(34, 139, 34);
            doc.text(`TOTAL A PAGAR : $${data.pago_colaborador.toLocaleString('es-CO')}`, 20, finalY);
        }
        
        // Guardar PDF
        doc.save(`reporte_pago_${colaborador.usuario}_${new Date().toISOString().slice(0,10)}.pdf`);
        
    } catch (error) {
        console.error('Error generando reporte:', error);
        alert('Error al generar el reporte PDF');
    }
}

async function generarReporteAdminPDF() {
    try {
        const response = await fetch(API_URL + '/api/resumen-todos-pagos');
        const data = await response.json();
        
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('landscape');
        
        // Encabezado
        doc.setFontSize(20);
        doc.setTextColor(44, 24, 16);
        doc.text('BellaSpa', 148, 20, { align: 'center' });
        
        doc.setFontSize(14);
        doc.setTextColor(100, 100, 100);
        doc.text('REPORTE GENERAL DE PAGOS A COLABORADORES', 148, 30, { align: 'center' });
        
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text(`Período: ${data.periodo.desde} al ${data.periodo.hasta}`, 14, 42);
        doc.text(`Fecha de emisión: ${new Date().toLocaleString('es-CO')}`, 14, 49);
        
        doc.line(14, 55, 290, 55);
        
        // Tabla de colaboradores
        doc.setFontSize(11);
        doc.setTextColor(44, 24, 16);
        doc.text('📊 RESUMEN POR COLABORADOR', 14, 65);
        
        const tableBody = data.colaboradores.map(c => [
            c.nombre,
            c.total_citas,
            `$${c.total_servicios.toLocaleString('es-CO')}`,
            `$${c.ganancia_administracion.toLocaleString('es-CO')}`,
            `$${c.pago_colaborador.toLocaleString('es-CO')}`
        ]);
        
        doc.autoTable({
            startY: 70,
            head: [['Colaborador', 'Citas', 'Total Servicios', '10% Admin', 'A Pagar (90%)']],
            body: tableBody,
            theme: 'striped',
            headStyles: { fillColor: [44, 24, 16], textColor: [255, 255, 255] },
            foot: [[
                'TOTALES',
                data.colaboradores.reduce((sum, c) => sum + c.total_citas, 0).toString(),
                `$${data.resumen_general.total_servicios.toLocaleString('es-CO')}`,
                `$${(data.resumen_general.total_servicios * 0.1).toLocaleString('es-CO')}`,
                `$${data.resumen_general.total_pagar_colaboradores.toLocaleString('es-CO')}`
            ]],
            footStyles: { fillColor: [240, 230, 210], textColor: [44, 24, 16], fontStyle: 'bold' }
        });
        
        // Resumen financiero del local
        let finalY = doc.lastAutoTable.finalY + 15;
        
        doc.setFontSize(12);
        doc.setTextColor(44, 24, 16);
        doc.text('GANANCIAS DEL LOCAL (Administración)', 14, finalY);
        finalY += 10;
        
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.text(`Total de servicios realizados en el período: $${data.resumen_general.total_servicios.toLocaleString('es-CO')}`, 20, finalY);
        finalY += 8;
        doc.text(`Total pagado a colaboradores (90%): $${data.resumen_general.total_pagar_colaboradores.toLocaleString('es-CO')}`, 20, finalY);
        finalY += 8;
        
        doc.setFontSize(13);
        doc.setTextColor(34, 139, 34);
        doc.text(`GANANCIA TOTAL DEL LOCAL (10%): $${data.resumen_general.total_ganancia_local.toLocaleString('es-CO')}`, 20, finalY);
        
        // Guardar PDF
        doc.save(`reporte_admin_pagos_${new Date().toISOString().slice(0,10)}.pdf`);
        
    } catch (error) {
        console.error('Error generando reporte:', error);
        alert('Error al generar el reporte PDF');
    }
}