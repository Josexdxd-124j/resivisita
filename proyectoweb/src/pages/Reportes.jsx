import { useState, useEffect, useRef } from 'react';

import Chart from 'chart.js/auto';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { obtenerVisitas } from '../data/visitas';
import { areas, estadoReserva, obtenerReservas } from '../data/reservas';

function formatearFechaHora(iso) {
  const d = new Date(iso);
  const dos = (n) => String(n).padStart(2, '0');
  return dos(d.getDate()) + '/' + dos(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + dos(d.getHours()) + ':' + dos(d.getMinutes());
}

function formatearFecha(f) {
  const [anio, mes, dia] = f.split('-');
  return dia + '/' + mes + '/' + anio;
}

function contarPor(lista, campo) {
  const conteo = {};
  lista.forEach((item) => {
    conteo[item[campo]] = (conteo[item[campo]] || 0) + 1;
  });
  return conteo;
}


function Reportes() {
  const [visitas, setVisitas] = useState([]);  
  const [reservas, setReservas] = useState([]); 
  const [vista, setVista] = useState('visitas'); 
  const canvasRef = useRef(null);  

  const activas = reservas.filter((r) => estadoReserva(r) === 'activa');
  const realizadas = reservas.filter((r) => estadoReserva(r) === 'realizada');
  const dentro = visitas.filter((v) => v.salida === null).length;

  useEffect(() => {
    obtenerVisitas().then((datos) => setVisitas(datos));
    obtenerReservas().then((datos) => setReservas(datos));
  }, []);

  useEffect(() => {
    let datos;
    if (vista === 'visitas') {
      const conteo = contarPor(visitas, 'departamento');
      datos = {
        labels: Object.keys(conteo),
        datasets: [{ label: 'Visitas', data: Object.values(conteo), backgroundColor: '#0d6efd' }],
      };
    } else {
      datos = {
        labels: areas,
        datasets: [
          { label: 'Activas', data: areas.map((a) => activas.filter((r) => r.area === a).length), backgroundColor: '#198754' },
          { label: 'Realizadas', data: areas.map((a) => realizadas.filter((r) => r.area === a).length), backgroundColor: '#0d6efd' },
        ],
      };
    }

    const grafico = new Chart(canvasRef.current, {
      type: 'bar',
      data: datos,
      options: {
        responsive: true,
        plugins: { legend: { display: vista === 'reservas' } },
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
      },
    });

    return () => grafico.destroy();
  }, [vista, visitas, reservas]);

  const generarPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text('ResiVisita - Reporte general', 14, 18);
    doc.setFontSize(10);
    doc.text('Generado el ' + formatearFechaHora(new Date().toISOString()), 14, 25);

    doc.setFontSize(12);
    doc.text('Visitas registradas (' + visitas.length + ')', 14, 35);
    autoTable(doc, {
      startY: 38,
      head: [['Visitante', 'Carnet', 'Depto.', 'Entrada', 'Salida']],
      body: visitas.map((v) => [
        v.visitante,
        v.documento,
        v.departamento,
        formatearFechaHora(v.entrada),
        v.salida ? formatearFechaHora(v.salida) : 'Sigue dentro',
      ]),
    });

    const vigentes = reservas
      .filter((r) => estadoReserva(r) !== 'cancelada')
      .sort((a, b) => a.fecha.localeCompare(b.fecha));

    const yFinal = doc.lastAutoTable ? doc.lastAutoTable.finalY : 100;
    doc.setFontSize(12);
    doc.text(
      'Reservas de áreas comunes: ' + activas.length + ' activas y ' + realizadas.length + ' realizadas',
      14,
      yFinal + 12
    );
    autoTable(doc, {
      startY: yFinal + 15,
      head: [['Área', 'Fecha', 'Residente', 'Depto.', 'Estado']],
      body: vigentes.map((r) => [
        r.area,
        formatearFecha(r.fecha),
        r.residente,
        r.departamento ? r.departamento : '-',
        estadoReserva(r) === 'activa' ? 'Activa' : 'Realizada',
      ]),
    });

    doc.save('reporte-resivisita.pdf');
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h1 className="h2 mb-0">Reportes</h1>
        <button className="btn btn-danger" onClick={generarPDF}>
          Descargar reporte en PDF
        </button>
      </div>

      {/* Tarjetas con los números principales */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card text-center h-100">
            <div className="card-body">
              <div className="fs-2 fw-bold">{visitas.length}</div>
              <div className="text-muted">Visitas registradas</div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card text-center h-100">
            <div className="card-body">
              <div className="fs-2 fw-bold">{dentro}</div>
              <div className="text-muted">Siguen dentro del edificio</div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card text-center h-100">
            <div className="card-body">
              <div className="fs-2 fw-bold text-success">{activas.length}</div>
              <div className="text-muted">Reservas activas</div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card text-center h-100">
            <div className="card-body">
              <div className="fs-2 fw-bold text-primary">{realizadas.length}</div>
              <div className="text-muted">Reservas realizadas</div>
            </div>
          </div>
        </div>
      </div>

      {/* Gráfico con selector de vista */}
      <div className="card">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <h2 className="h5 mb-0">
              {vista === 'visitas' ? 'Visitas por departamento' : 'Reservas por área común (activas y realizadas)'}
            </h2>
            <select
              className="form-select w-auto"
              value={vista}
              onChange={(e) => setVista(e.target.value)}
            >
              <option value="visitas">Visitas por departamento</option>
              <option value="reservas">Reservas por área común</option>
            </select>
          </div>
          <canvas ref={canvasRef}></canvas>
        </div>
      </div>
    </div>
  );
}

export default Reportes;
