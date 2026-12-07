/* =====================================================
   CONFIGURAÇÃO CENTRAL DE ROTAS
   - Público (slug)
   - Atleta (registro, cadastro, dashboard)
   - Admin (curadoria e criação histórica)
   ===================================================== */

import { Routes, Route, Navigate } from "react-router-dom"
import { ProtectedRoute } from "@/auth/ProtectedRoute"

/* ======================
   Layouts
   ====================== */
import LayoutPublic from "@/layouts/LayoutPublic"
import LayoutAdmin from "@/pages/admin/LayoutAdmin"
import LayoutAtleta from "@/pages/atleta/LayoutAtleta"

/* ======================
   Público
   ====================== */
import Home from "@/pages/public/Home"
import Sobre from "@/pages/public/Sobre"
import CarmenBrandao from "@/pages/public/CarmenBrandao"
import Arquitetura from "@/pages/public/Arquitetura"
import ModalidadesList from "@/pages/public/ModalidadesList"
import ModalidadeDetail from "@/pages/public/ModalidadeDetail"
import AtletasList from "@/pages/public/AtletasList"
import AtletaDetail from "@/pages/public/AtletaDetail"
import ItemAcervoDetail from "@/pages/public/ItemAcervoDetail"
import Pioneiras from "@/pages/public/Pioneiras"
import Mapa from "@/pages/public/Mapa"
import PioneiraDetail from "@/pages/public/PioneiraDetail"
import Login from "@/pages/admin/Login"

/* ======================
   Atleta – Acesso Livre
   ====================== */
import AtletaRegistroForm from "@/pages/atleta/AtletaRegistroForm"
import FotografaRegistroForm from "@/pages/public/FotografaRegistroForm"
import EsqueciSenha from "@/pages/public/EsqueciSenha"
import Acessibilidade from "@/pages/public/Acessibilidade"
import RedefinirSenha from "@/pages/public/RedefinirSenha"
import LicencaDownload from "@/pages/public/LicencaDownload"

/* ======================
   Atleta – Protegido
   ====================== */
import AtletaCadastroForm from "@/pages/atleta/AtletaCadastroForm"
import AtletaDashboard from "@/pages/atleta/AtletaDashboard"
import AtletaPerfil from "@/pages/atleta/AtletaPerfil"
import AtletaExtrato from "@/pages/atleta/AtletaExtrato"
import AtletaContrato from "@/pages/atleta/AtletaContrato"
import AtletaAcervo from "@/pages/atleta/AtletaAcervo"
import AtletaAutorizacoes from "@/pages/atleta/AtletaAutorizacoes"

/* ======================
   Admin
   ====================== */
import AdminDashboard from "@/pages/admin/AdminDashboard"
import AdminModalidades from "@/pages/admin/AdminModalidades"
import ModalidadeForm from "@/pages/admin/ModalidadeForm"
import AdminAtletas from "@/pages/admin/AdminAtletas"
import AtletaForm from "@/pages/admin/AtletaForm"
import AdminConfiguracaoFiscal from "@/pages/admin/AdminConfiguracaoFiscal"
import AdminContratos from "@/pages/admin/AdminContratos"
import AdminRecebimentos from "@/pages/admin/AdminRecebimentos"
import AdminAutorizacoesImagem from "@/pages/admin/AdminAutorizacoesImagem"
import AdminVendas from "@/pages/admin/AdminVendas"
import AdminPedidosLicenciamento from "@/pages/admin/AdminPedidosLicenciamento"
import AdminSimulacaoLicenciamento from "@/pages/admin/AdminSimulacaoLicenciamento"
import AdminExtratoAtleta from "@/pages/admin/AdminExtratoAtleta"

/* ======================
   Admin – Acervo
   ====================== */
import AdminAtletaAcervo from "@/pages/admin/AdminAtletaAcervo"
import AdminAcervo from "@/pages/admin/AdminAcervo"
import AdminItemAcervoForm from "@/pages/admin/AdminItemAcervoForm"
import AdminItemAcervoImagens from "@/pages/admin/AdminItemAcervoImagens"
import AdminPioneiras from "@/pages/admin/AdminPioneiras"
import AdminRelatorios from "@/pages/admin/AdminRelatorios"
import PioneiraForm from "@/pages/admin/PioneiraForm"

export function AppRoutes() {
  return (
    <Routes>
      {/* =====================================================
          PÚBLICO
         ===================================================== */}
      <Route element={<LayoutPublic />}>
        <Route path="/" element={<Home />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/carmen-brandao" element={<CarmenBrandao />} />
        {/* Endereço antigo da homenagem (antes de 2026-12) */}
        <Route path="/carmen-lydia" element={<Navigate to="/carmen-brandao" replace />} />
        <Route path="/acessibilidade" element={<Acessibilidade />} />
        <Route path="/arquitetura" element={<Arquitetura />} />

        <Route path="/modalidades" element={<ModalidadesList />} />
        <Route path="/modalidades/:slug" element={<ModalidadeDetail />} />

        <Route path="/atletas" element={<AtletasList />} />
        <Route path="/atleta/:slug" element={<AtletaDetail />} />

        <Route path="/pioneiras" element={<Pioneiras />} />
        <Route path="/mapa" element={<Mapa />} />
        <Route path="/pioneiras/:id" element={<PioneiraDetail />} />

        {/* Detalhe do Item do Acervo */}
        <Route path="/acervo/item/:id" element={<ItemAcervoDetail />} />

        {/* Download do original licenciado (link do e-mail) */}
        <Route path="/licenca/:token" element={<LicencaDownload />} />

        {/* Registro inicial da atleta */}
        <Route path="/atleta/registro" element={<AtletaRegistroForm />} />
        <Route path="/fotografa/registro" element={<FotografaRegistroForm />} />

        <Route path="/login" element={<Login />} />
        <Route path="/esqueci-senha" element={<EsqueciSenha />} />
        <Route path="/redefinir-senha" element={<RedefinirSenha />} />
      </Route>

      {/* =====================================================
          ATLETA (ROLE_ATLETA)
         ===================================================== */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={["ROLE_ATLETA"]}>
            <LayoutAtleta />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard/atleta" replace />} />

        {/* Dashboard */}
        <Route path="atleta" element={<AtletaDashboard />} />

        {/* Completar cadastro após login */}
        <Route path="cadastro" element={<AtletaCadastroForm />} />

        {/* Perfil e financeiro */}
        <Route path="perfil" element={<AtletaPerfil />} />
        <Route path="extrato" element={<AtletaExtrato />} />
        <Route path="contrato" element={<AtletaContrato />} />
        <Route path="acervo" element={<AtletaAcervo />} />
        <Route path="autorizacoes" element={<AtletaAutorizacoes />} />
      </Route>

      {/* =====================================================
          ADMIN (ROLE_ADMIN)
         ===================================================== */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["ROLE_ADMIN"]}>
            <LayoutAdmin />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />

        {/* Atletas */}
        <Route path="atletas" element={<AdminAtletas />} />
        <Route path="atletas/nova" element={<AtletaForm />} />
        <Route path="atletas/editar/:id" element={<AtletaForm />} />

        {/* Acervo por atleta */}
        <Route
          path="atletas/:id/acervo"
          element={<AdminAtletaAcervo />}
        />

        {/* Itens de acervo */}
        <Route path="acervo" element={<AdminAcervo />} />
        <Route
          path="acervo/novo"
          element={<AdminItemAcervoForm />}
        />
        <Route
          path="acervo/editar/:id"
          element={<AdminItemAcervoForm />}
        />
        <Route
          path="acervo/imagens/:itemId"
          element={<AdminItemAcervoImagens />}
        />

        {/* Modalidades */}
        <Route path="modalidades" element={<AdminModalidades />} />

        {/* Relatórios (PDF e Excel) */}
        <Route path="relatorios" element={<AdminRelatorios />} />

        {/* Pioneiras */}
        <Route path="pioneiras" element={<AdminPioneiras />} />
        <Route path="pioneiras/novo" element={<PioneiraForm />} />
        <Route path="pioneiras/editar/:id" element={<PioneiraForm />} />
        <Route path="modalidades/nova" element={<ModalidadeForm />} />
        <Route path="modalidades/editar/:id" element={<ModalidadeForm />} />

        {/* Licenciamento */}
        <Route path="licenciamentos" element={<AdminVendas />} />
        <Route path="licenciamentos/pedidos" element={<AdminPedidosLicenciamento />} />
        <Route
          path="licenciamentos/simulacao"
          element={<AdminSimulacaoLicenciamento />}
        />
        <Route
          path="licenciamentos/extratos"
          element={<AdminExtratoAtleta />}
        />

        {/* Jurídico */}
        <Route path="contratos" element={<AdminContratos />} />
        <Route path="autorizacoes-imagem" element={<AdminAutorizacoesImagem />} />
        <Route path="recebimentos" element={<AdminRecebimentos />} />

        {/* Fiscal */}
        <Route
          path="configuracao-fiscal"
          element={<AdminConfiguracaoFiscal />}
        />
      </Route>

      {/* =====================================================
          FALLBACK
         ===================================================== */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}