import React, { useState, useEffect } from 'react';
import { db } from "../../servicios/firebaseConfig";
import { doc, getDoc, setDoc } from "firebase/firestore";
import Swal from 'sweetalert2';

const TabConfiguracion = () => {
  const [config, setConfig] = useState({
    aliasCobro: '',
    cbuCobro: '',
    titularCobro: '',
    bancoCobro: '',
    mantenimiento: false
  });
  const [loading, setLoading] = useState(false);
  const [cargandoDatos, setCargandoDatos] = useState(true);

  // Cargamos la configuración global desde Firestore
  useEffect(() => {
    const cargarConfig = async () => {
      try {
        const docRef = doc(db, "sistema", "configuracion_global");
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setConfig(docSnap.data());
        }
      } catch (error) {
        console.error("Error cargando configuración:", error);
      }
      setCargandoDatos(false);
    };

    cargarConfig();
  }, []);

  const guardarConfiguracion = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const docRef = doc(db, "sistema", "configuracion_global");
      // Usamos setDoc con merge: true para crear el documento si no existe, o actualizarlo si ya está
      await setDoc(docRef, {
        aliasCobro: config.aliasCobro.trim(),
        cbuCobro: config.cbuCobro.trim(),
        titularCobro: config.titularCobro.trim(),
        bancoCobro: config.bancoCobro.trim(),
        mantenimiento: config.mantenimiento,
        ultimaActualizacion: new Date()
      }, { merge: true });

      Swal.fire({
        title: '¡Configuración Guardada!',
        text: 'Los datos globales de la plataforma se actualizaron correctamente.',
        icon: 'success',
        customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-success rounded-pill px-4 fw-bold' },
        buttonsStyling: false
      });
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: 'Hubo un problema al guardar la configuración: ' + error.message,
        icon: 'error',
        customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-dark rounded-pill px-4 fw-bold' },
        buttonsStyling: false
      });
    }
    setLoading(false);
  };

  const toggleMantenimiento = () => {
    setConfig({ ...config, mantenimiento: !config.mantenimiento });
  };

  if (cargandoDatos) {
    return <div className="d-flex justify-content-center py-5"><div className="spinner-border text-primary"></div></div>;
  }

  return (
    <div className="row justify-content-center animate__animated animate__fadeIn">
      <div className="col-lg-8">
        <div className="mb-4">
          <h4 className="fw-bold text-azul mb-1 d-flex align-items-center">
            <span className="material-symbols-outlined me-2 text-primary fs-3">settings_applications</span>
            Configuración Global
          </h4>
          <p className="text-muted m-0 small">Ajustes críticos del sistema. Los cambios impactan en toda la plataforma.</p>
        </div>

        <form onSubmit={guardarConfiguracion}>
          {/* TARJETA: DATOS DE COBRO */}
          <div className="card border-0 shadow-sm rounded-4 bg-white mb-4">
            <div className="card-header bg-white border-bottom p-4">
              <h6 className="fw-bold m-0 d-flex align-items-center text-dark">
                <span className="material-symbols-outlined me-2 text-success">account_balance</span>
                Datos de Cobro Oficiales
              </h6>
              <p className="small text-muted m-0 mt-1">Estos son los datos que verán los estudiantes al momento de pagar una clase.</p>
            </div>
            <div className="card-body p-4">
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">Alias</label>
                  <input type="text" className="form-control" value={config.aliasCobro} onChange={e => setConfig({...config, aliasCobro: e.target.value})} placeholder="Ej: CLASEAR.PAGOS" required />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">CBU / CVU</label>
                  <input type="text" className="form-control" value={config.cbuCobro} onChange={e => setConfig({...config, cbuCobro: e.target.value})} placeholder="0000000000000000000000" required />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">Titular de la cuenta</label>
                  <input type="text" className="form-control" value={config.titularCobro} onChange={e => setConfig({...config, titularCobro: e.target.value})} placeholder="Nombre y Apellido" required />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">Banco / Billetera Virtual</label>
                  <input type="text" className="form-control" value={config.bancoCobro} onChange={e => setConfig({...config, bancoCobro: e.target.value})} placeholder="Ej: MercadoPago" required />
                </div>
              </div>
            </div>
          </div>

          {/* TARJETA: ESTADO DEL SISTEMA */}
          <div className="card border-0 shadow-sm rounded-4 bg-hueso mb-4">
            <div className="card-body p-4 d-flex justify-content-between align-items-center">
              <div>
                <h6 className="fw-bold m-0 d-flex align-items-center text-dark">
                  <span className="material-symbols-outlined me-2 text-warning">construction</span>
                  Modo Mantenimiento
                </h6>
                <p className="small text-muted m-0 mt-1">Si lo activás, los alumnos verán un cartel de "Estamos mejorando la web" y no podrán iniciar sesión.</p>
              </div>
              <div className="form-check form-switch m-0 ms-3">
                <input 
                  className="form-check-input cursor-pointer shadow-sm" 
                  type="checkbox" 
                  checked={config.mantenimiento} 
                  onChange={toggleMantenimiento} 
                  style={{ width: '3em', height: '1.5em' }}
                />
              </div>
            </div>
          </div>

          {/* BOTÓN GUARDAR */}
          <div className="d-flex justify-content-end">
            <button type="submit" className="btn text-white rounded-pill px-5 fw-bold shadow-sm" style={{ backgroundColor: '#192025' }} disabled={loading}>
              {loading ? (
                <><span className="spinner-border spinner-border-sm me-2"></span>Guardando...</>
              ) : 'Guardar Configuración'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TabConfiguracion;