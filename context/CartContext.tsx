import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

type Item = {
  id: string;
  nome: string;
  preco: number;
  quantidade: number;
};

type ItemInput = Omit<Item, "quantidade">;

type Pedido = {
  id: string;
  itens: Item[];
  total: number;
  data: string;
  endereco: string;
};

type CartContextType = {
  itens: Item[];
  pedidos: Pedido[];

  adicionar: (item: ItemInput) => void;
  remover: (id: string) => void;
  limpar: () => void;

  finalizarPedido: (endereco: string) => void;

  total: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

type ProviderProps = {
  children: ReactNode;
};

export function CartProvider({ children }: ProviderProps) {
  const [itens, setItens] = useState<Item[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);

  // ➕ adicionar item
  const adicionar = useCallback((item: ItemInput) => {
    setItens((prev) => {
      const existe = prev.find((i) => i.id === item.id);

      if (existe) {
        return prev.map((i) =>
          i.id === item.id
            ? { ...i, quantidade: i.quantidade + 1 }
            : i
        );
      }

      return [...prev, { ...item, quantidade: 1 }];
    });
  }, []);

  // ❌ remover item
  const remover = useCallback((id: string) => {
    setItens((prev) => prev.filter((i) => i.id !== id));
  }, []);

  // 🧹 limpar carrinho
  const limpar = useCallback(() => {
    setItens([]);
  }, []);

  // 💰 total sempre atualizado
  const total = useMemo(() => {
    return itens.reduce(
      (sum, item) => sum + item.preco * item.quantidade,
      0
    );
  }, [itens]);

  // 🚀 finalizar pedido (SEGURADO E SEM BUG)
  const finalizarPedido = useCallback((endereco: string) => {
    if (itens.length === 0) return;

    const novoPedido: Pedido = {
      id: String(Date.now()),
      itens: [...itens],
      total: itens.reduce(
        (sum, item) => sum + item.preco * item.quantidade,
        0
      ),
      data: new Date().toLocaleString(),
      endereco,
    };

    setPedidos((prev) => [novoPedido, ...prev]);
    setItens([]);
  }, [itens]);

  const value = useMemo(
    () => ({
      itens,
      pedidos,
      adicionar,
      remover,
      limpar,
      finalizarPedido,
      total,
    }),
    [itens, pedidos, adicionar, remover, limpar, finalizarPedido, total]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart deve ser usado dentro do CartProvider");
  }

  return context;
}