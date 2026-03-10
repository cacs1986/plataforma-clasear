import React, { useState, useEffect } from 'react';
import { db } from "../../servicios/firebaseConfig";
import { collection, getDocs, query, where, doc, updateDoc } from "firebase/firestore";
import Swal from 'sweetalert2';
import { formatearTexto } from '../../utils/helpers';

const TabReservas = () => {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reservaSeleccionada, setReservaSeleccionada] = useState(null);

  const cargarReservas = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "disponibilidad"), where("estado", "==", "reservado"));
      const snap = await getDocs(q);
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setReservas(docs);
    } catch (e) { 
      console.error(e); 
    }
    setLoading(false);
  };

  useEffect(() => { cargarReservas(); }, []);

  const confirmarPago = async (reserva) => {
    const { value: link } = await Swal.fire({
      title: 'Validar Pago y Crear Sala',
      input: 'url',
      inputLabel: 'Ingresá el link de Jitsi / Meet para esta clase',
      inputValue: reserva.linkClase || `https://meet.jit.si/Clasear-${reserva.materiaNombre.replace(/\s+/g, '')}-${reserva.id}`,
      showCancelButton: true,
      confirmButtonText: 'Validar y Habilitar',
      cancelButtonText: 'Cancelar',
      buttonsStyling: false,
      width: '26em', // Límite de ancho para que no desborde en móvil
      customClass: {
        popup: 'rounded-4 shadow-lg border-0',
        title: 'fw-bold text-azul fs-4 mb-3',
        input: 'form-control form-control-lg bg-light border-0 shadow-sm rounded-3 mb-3 w-100',
        inputLabel: 'small text-muted fw-bold text-uppercase mb-2',
        confirmButton: 'btn btn-clasear-verde text-white rounded-pill px-4 fw-bold shadow-sm mx-2 mb-2',
        cancelButton: 'btn btn-outline-dark rounded-pill px-4 fw-bold mx-2 mb-2' 
      },
      didOpen: () => {
        const input = Swal.getInput();
        if(input) {
          // LA SOLUCIÓN MÁGICA: Matamos los márgenes laterales de SweetAlert
          input.style.marginLeft = '0';
          input.style.marginRight = '0';
          input.style.marginTop = '15px'; // Le damos un respiro arriba
          input.style.width = '100%';
          input.style.maxWidth = '100%';
          input.style.boxSizing = 'border-box';
          
          input.addEventListener('focus', () => input.select());
        }
      }
    });

    if (link) {
      try {
        await updateDoc(doc(db, "disponibilidad", reserva.id), {
          estado: "confirmado",
          pagoValidado: true,
          linkClase: link,
          fechaValidacion: new Date()
        });
        
        // MODAL DE ÉXITO 
        Swal.fire({
          title: '¡Aprobado!',
          text: 'El pago fue validado y la sala habilitada.',
          icon: 'success',
          buttonsStyling: false,
          customClass: {
            popup: 'rounded-4 shadow-lg border-0',
            title: 'fw-bold text-azul',
            confirmButton: 'btn btn-success rounded-pill px-5 fw-bold shadow-sm'
          }
        });
        cargarReservas();
      } catch (e) { 
        // MODAL DE ERROR PREMIUM
        Swal.fire({
          title: 'Error de permisos',
          text: 'Revisá las reglas de Firebase. Detalle: ' + e.message,
          icon: 'error',
          buttonsStyling: false,
          customClass: {
            popup: 'rounded-4 shadow-lg border-0',
            title: 'fw-bold text-danger',
            confirmButton: 'btn text-white rounded-pill px-5 fw-bold shadow-sm'
          },
          didOpen: () => {
             const confirmBtn = Swal.getConfirmButton();
             confirmBtn.style.backgroundColor = '#192025';
          }
        }); 
      }
    }
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

  return (
    <div className="animate__animated animate__fadeIn">
      
      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
        <div className="card-header bg-white border-bottom p-4 d-flex justify-content-between align-items-center">
          <div>
            <h5 className="fw-bold text-azul m-0 d-flex align-items-center">
              <span className="material-symbols-outlined me-2 text-warning">pending_actions</span>
              Pagos Pendientes de Validación
            </h5>
            <p className="text-muted small m-0 mt-1">Revisá los comprobantes y aprobá para habilitar las clases.</p>
          </div>
          <span className="badge bg-warning text-dark rounded-pill px-3 py-2 fs-6 shadow-sm">
            {reservas.length} Pendientes
          </span>
        </div>

        <div className="table-responsive">
          <table className="table align-middle table-hover mb-0">
            <thead className="table-light text-uppercase text-muted small">
              <tr>
                <th className="px-4 py-3">Usuarios</th>
                <th>Materia</th>
                <th>Fecha y Hora</th>
                <th className="text-end px-4">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {reservas.length > 0 ? reservas.map(r => (
                <tr key={r.id}>
                  <td className="px-4">
                    <div className="d-flex flex-column gap-1">
                      <div className="small d-flex align-items-center"><span className="badge bg-primary bg-opacity-10 text-primary border border-primary me-2" style={{width:'25px'}}>A</span> <strong>{formatearTexto(r.alumnoNombre || "Alumno")}</strong></div>
                      <div className="small d-flex align-items-center"><span className="badge bg-secondary bg-opacity-10 text-secondary border border-secondary me-2" style={{width:'25px'}}>P</span> <strong>{formatearTexto(r.profeNombre || "Profesor")}</strong></div>
                    </div>
                  </td>
                  <td>
                    <div className="fw-bold text-azul">{formatearTexto(r.materiaNombre || "")}</div>
                    <small className="text-muted">{formatearTexto(r.nivel || "")} {r.materiaAnio && `- ${r.materiaAnio}`}</small>
                  </td>
                  <td>
                    <div className="fw-bold text-dark">{r.hora} hs</div>
                    <small className="text-muted">{r.fecha.split('-').reverse().join('/')}</small>
                  </td>
                  <td className="text-end px-4">
                    <button className="btn btn-sm btn-light border text-primary rounded-pill px-3 fw-bold shadow-sm me-2" data-bs-toggle="modal" data-bs-target="#modalDetalles" onClick={() => setReservaSeleccionada(r)}>
                      <span className="material-symbols-outlined align-middle" style={{fontSize:'16px'}}>visibility</span>
                    </button>
                    <button className="btn btn-sm btn-clasear-verde text-white rounded-pill px-3 fw-bold shadow-sm" onClick={() => confirmarPago(r)}>
                      <span className="material-symbols-outlined align-middle me-1" style={{fontSize:'16px'}}>check_circle</span>
                      APROBAR
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="text-center py-5">
                    <span className="material-symbols-outlined display-4 text-muted opacity-25 mb-2">task_alt</span>
                    <h5 className="fw-bold text-azul">Todo al día</h5>
                    <p className="text-muted mb-0">No hay pagos pendientes de validación.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="modal fade" id="modalDetalles" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 rounded-4 shadow-lg">
            <div className="modal-header border-bottom-0 pb-0 pt-4 px-4 text-center d-block position-relative">
              <div className="mx-auto bg-light rounded-circle d-flex align-items-center justify-content-center mb-2" style={{ width: '50px', height: '50px' }}>
                <span className="material-symbols-outlined fs-3 text-azul">receipt_long</span>
              </div>
              <h5 className="modal-title fw-bold text-azul">Detalles de la Reserva</h5>
              <button type="button" className="btn-close position-absolute end-0 top-0 m-3 shadow-none" data-bs-dismiss="modal"></button>
            </div>
            <div className="modal-body p-4">
              {reservaSeleccionada && (
                <div className="bg-light p-4 rounded-4 border">
                  <div className="d-flex justify-content-between border-bottom pb-3 mb-3">
                    <div>
                      <label className="small text-muted text-uppercase fw-bold d-block">Materia</label>
                      <span className="fw-bold fs-5 text-dark">{formatearTexto(reservaSeleccionada.materiaNombre || "")}</span>
                    </div>
                    <div className="text-end">
                      <label className="small text-muted text-uppercase fw-bold d-block">Precio</label>
                      <span className="fw-bold text-success fs-5">$ {reservaSeleccionada.precio || 0}</span>
                    </div>
                  </div>
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="small text-muted text-uppercase fw-bold d-block mb-1">Día y Hora</label>
                      <span className="badge bg-primary bg-opacity-10 text-primary border border-primary fs-6 px-3 py-2 rounded-pill">{reservaSeleccionada.fecha.split('-').reverse().join('/')} a las {reservaSeleccionada.hora} hs</span>
                    </div>
                    <div className="col-12 mt-4">
                      <label className="small text-muted text-uppercase fw-bold d-block">Profesor</label>
                      <span className="fw-bold text-dark">{formatearTexto(reservaSeleccionada.profeNombre || "")}</span>
                    </div>
                    <div className="col-12">
                      <label className="small text-muted text-uppercase fw-bold d-block">Alumno</label>
                      <span className="fw-bold text-dark">{formatearTexto(reservaSeleccionada.alumnoNombre || "")}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer border-0 pt-0 mt-2 px-4 pb-4">
              <button 
                type="button" 
                className="btn text-white rounded-pill w-100 fw-bold shadow-sm py-2" 
                style={{ backgroundColor: '#192025' }} 
                data-bs-dismiss="modal"
              >
                Cerrar Detalle
              </button>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default TabReservas;