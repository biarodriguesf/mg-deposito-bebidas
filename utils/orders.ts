import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";

import { db } from "../services/firebase";

export type Pedido = {
  id: string;
  endereco: string;
  total: number;
  status: "RECEBIDO" | "PREPARANDO" | "SAIU" | "ENTREGUE";
  data: string;
  itens: any[];
};

// SALVAR PEDIDO
export async function salvarPedido(pedido: Omit<Pedido, "id">) {
  await addDoc(collection(db, "pedidos"), pedido);
}

// TEMPO REAL (iFood)
export function listenPedidos(callback: (data: Pedido[]) => void) {
  const q = query(collection(db, "pedidos"), orderBy("data", "desc"));

  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as any),
    })) as Pedido[];

    callback(data);
  });
}

// UPDATE STATUS
export async function updateStatus(id: string, status: Pedido["status"]) {
  await updateDoc(doc(db, "pedidos", id), { status });
}