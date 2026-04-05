import type { RouteObject } from "react-router-dom";
import NotFound from "../pages/NotFound";
import Home from "../pages/home/page";
import Pedido from "../pages/pedido/page";
import Entrega from "../pages/entrega/page";
import Upsell from "../pages/upsell/page";
import PagamentoAmostra from "../pages/pagamento-amostra/page";
import PagamentoTratamento from "../pages/pagamento-tratamento/page";

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/pedido",
    element: <Pedido />,
  },
  {
    path: "/entrega",
    element: <Entrega />,
  },
  {
    path: "/oferta-extra",
    element: <Upsell />,
  },
  {
    path: "/pagamento-amostra",
    element: <PagamentoAmostra />,
  },
  {
    path: "/pagamento-tratamento",
    element: <PagamentoTratamento />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;
