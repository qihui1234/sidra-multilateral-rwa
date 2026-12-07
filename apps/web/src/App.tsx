import { useCallback, useEffect, useState } from 'react';
import {
  useAccount,
  useConnect,
  useDisconnect,
  usePublicClient,
  useWriteContract,
} from 'wagmi';
import { decodeEventLog, formatEther, isAddress, parseEther } from 'viem';
import { SERVICES } from '@mizan/contracts-sdk';
import { addresses, apiBase, escrowAbi, feeAbi, nativeSymbol } from './lib/contracts';

type Msg = { text: string; kind: 'idle' | 'ok' | 'err' };
type Order = {
  id: string;
  seller: string;
  buyer: string | null;
  amount: string;
  currency: string;
  status: string;
  dealId: string | null;
  createdAt: string;
};

const EMPTY: Msg = { text: '', kind: 'idle' };

function short(a?: string | null) {
  if (!a) return '-';
  return a.slice(0, 6) + '...' + a.slice(-4);
}

function msgClass(kind: Msg['kind']) {
  if (kind === 'ok') return 'msg-ok';
  if (kind === 'err') return 'msg-err';
  return 'msg-idle';
}

export default function App() {
  const { address, isConnected, chain } = useAccount();
  const { connectors, connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();

  const [seller, setSeller] = useState('');
  const [amount, setAmount] = useState('');
  const [service, setService] = useState(0);
  const [dealIdInput, setDealIdInput] = useState('');
  const [orderMsg, setOrderMsg] = useState<Msg>(EMPTY);
  const [feeMsg, setFeeMsg] = useState<Msg>(EMPTY);
  const [releaseMsg, setReleaseMsg] = useState<Msg>(EMPTY);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersMsg, setOrdersMsg] = useState('');

  const refreshOrders = useCallback(async () => {
    try {
      const res = await fetch(apiBase + '/api/orders');
      const data = await res.json();
      setOrders(data.orders ?? []);
      setOrdersMsg('');
    } catch (e) {
      setOrdersMsg('订单加载失败：' + (e as Error).message);
    }
  }, []);

  useEffect(() => {
    void refreshOrders();
  }, [refreshOrders]);

  async function postOrder(payload: Record<string, unknown>) {
    try {
      await fetch(apiBase + '/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // 记账失败不阻断链上交易
    }
  }

  async function onCreateDeal() {
    if (!isConnected) return setOrderMsg({ text: '请先连接钱包', kind: 'err' });
    if (!publicClient) return setOrderMsg({ text: 'RPC 未就绪', kind: 'err' });
    if (!isAddress(addresses.escrow)) return setOrderMsg({ text: '未配置 Escrow 合约地址', kind: 'err' });
    if (!isAddress(seller)) return setOrderMsg({ text: '卖家地址不合法', kind: 'err' });

    let value: bigint;
    try {
      value = parseEther(amount || '0');
    } catch {
      return setOrderMsg({ text: '金额格式不对', kind: 'err' });
    }
    if (value <= 0n) return setOrderMsg({ text: '金额必须大于 0', kind: 'err' });

    try {
      setOrderMsg({ text: '发送交易中...', kind: 'idle' });
      const hash = await writeContractAsync({
        address: addresses.escrow as `0x${string}`,
        abi: escrowAbi,
        functionName: 'createDeal',
        args: [seller as `0x${string}`],
        value,
      });
      const receipt = await publicClient.waitForTransactionReceipt({ hash });

      let newDealId: bigint | null = null;
      for (const log of receipt.logs) {
        try {
          const decoded = decodeEventLog({ abi: escrowAbi, data: log.data, topics: log.topics });
          if (decoded.eventName === 'DealCreated') {
            newDealId = (decoded.args as { dealId: bigint }).dealId;
          }
        } catch {
          // 非本合约日志
        }
      }

      await postOrder({
        seller,
        buyer: address,
        amount,
        txHash: hash,
        dealId: newDealId === null ? null : newDealId.toString(),
      });
      setOrderMsg({ text: `下单成功 · Deal #${newDealId ?? '?'} · tx ${hash.slice(0, 10)}...`, kind: 'ok' });
      if (newDealId !== null) setDealIdInput(newDealId.toString());
      void refreshOrders();
    } catch (e: any) {
      setOrderMsg({ text: '下单失败：' + (e?.shortMessage ?? e?.message ?? e), kind: 'err' });
    }
  }

  async function onPayFee() {
    if (!isConnected) return setFeeMsg({ text: '请先连接钱包', kind: 'err' });
    if (!publicClient) return setFeeMsg({ text: 'RPC 未就绪', kind: 'err' });
    if (!isAddress(addresses.fee)) return setFeeMsg({ text: '未配置 Fee 合约地址', kind: 'err' });

    try {
      setFeeMsg({ text: '读取链上费率...', kind: 'idle' });
      const feeWei = await publicClient.readContract({
        address: addresses.fee as `0x${string}`,
        abi: feeAbi,
        functionName: 'flatFee',
        args: [service],
      });
      setFeeMsg({ text: `发送交易中（${formatEther(feeWei)} ${nativeSymbol}）...`, kind: 'idle' });
      const hash = await writeContractAsync({
        address: addresses.fee as `0x${string}`,
        abi: feeAbi,
        functionName: 'pay',
        args: [service],
        value: feeWei,
      });
      await publicClient.waitForTransactionReceipt({ hash });
      setFeeMsg({ text: `服务费已支付 · tx ${hash.slice(0, 10)}...`, kind: 'ok' });
    } catch (e: any) {
      setFeeMsg({ text: '支付失败：' + (e?.shortMessage ?? e?.message ?? e), kind: 'err' });
    }
  }

  async function onRelease() {
    if (!isConnected) return setReleaseMsg({ text: '请先连接钱包', kind: 'err' });
    if (!publicClient) return setReleaseMsg({ text: 'RPC 未就绪', kind: 'err' });
    if (!isAddress(addresses.escrow)) return setReleaseMsg({ text: '未配置 Escrow 合约地址', kind: 'err' });

    const id = Number(dealIdInput);
    if (!Number.isInteger(id) || id <= 0) return setReleaseMsg({ text: 'Deal ID 不合法', kind: 'err' });

    try {
      setReleaseMsg({ text: '发送交易中...', kind: 'idle' });
      const hash = await writeContractAsync({
        address: addresses.escrow as `0x${string}`,
        abi: escrowAbi,
        functionName: 'release',
        args: [BigInt(id)],
      });
      await publicClient.waitForTransactionReceipt({ hash });
      setReleaseMsg({ text: '已放款给卖家 · tx ' + hash.slice(0, 10) + '...', kind: 'ok' });
    } catch (e: any) {
      setReleaseMsg({ text: '放款失败：' + (e?.shortMessage ?? e?.message ?? e), kind: 'err' });
    }
  }

  const configured = isAddress(addresses.escrow) && isAddress(addresses.fee);

  return (
    <div className='flex min-h-screen flex-col'>
      <header className='sticky top-0 z-10 flex items-center justify-between border-b border-mizan-gold/25 bg-mizan-green/60 px-5 py-3 backdrop-blur'>
        <div className='flex items-center gap-3'>
          <img
            src='/logo.png'
            alt='MIZAN'
            className='h-10 w-10 object-contain'
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
          <div>
            <h1 className='text-lg font-bold tracking-[0.2em] text-mizan-gold'>MIZAN</h1>
            <p className='text-xs text-mizan-muted'>Toward Fair Trade · 天平通证</p>
          </div>
        </div>
        <div className='flex items-center gap-3'>
          {isConnected ? (
            <>
              <span className='text-xs text-mizan-muted'>
                {short(address)}{chain ? ' · ' + chain.name : ''}
              </span>
              <button className='btn-ghost' onClick={() => disconnect()}>断开</button>
            </>
          ) : (
            <button
              className='btn'
              disabled={isPending || !connectors[0]}
              onClick={() => connectors[0] && connect({ connector: connectors[0] })}
            >
              连接钱包
            </button>
          )}
        </div>
      </header>

      <main className='mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6'>
        {!configured && (
          <div className='rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200'>
            合约地址未配置：在 apps/web/.env 里填入 VITE_ESCROW_ADDRESS / VITE_FEE_ADDRESS 后重启开发服务器。
          </div>
        )}

        <section className='card'>
          <h2 className='mb-3 text-base font-semibold text-mizan-gold2'>① 下单 · 把货款锁进托管</h2>
          <div className='grid gap-3 sm:grid-cols-2'>
            <div>
              <label className='label'>卖家地址</label>
              <input className='input' value={seller} onChange={(e) => setSeller(e.target.value)} placeholder='0x...' />
            </div>
            <div>
              <label className='label'>金额（{nativeSymbol}）</label>
              <input className='input' value={amount} onChange={(e) => setAmount(e.target.value)} placeholder='0.01' inputMode='decimal' />
            </div>
          </div>
          <div className='mt-4 flex flex-wrap items-center gap-3'>
            <button className='btn' onClick={() => void onCreateDeal()}>提交下单</button>
            <span className={msgClass(orderMsg.kind)}>{orderMsg.text}</span>
          </div>
        </section>

        <section className='card'>
          <h2 className='mb-3 text-base font-semibold text-mizan-gold2'>② 支付服务费 · 定额，不随金额/时间增长</h2>
          <div className='grid gap-3 sm:grid-cols-2'>
            <div>
              <label className='label'>服务类型</label>
              <select className='input' value={service} onChange={(e) => setService(Number(e.target.value))}>
                {SERVICES.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}（{s.feeEth} {nativeSymbol}）</option>
                ))}
              </select>
            </div>
          </div>
          <div className='mt-4 flex flex-wrap items-center gap-3'>
            <button className='btn' onClick={() => void onPayFee()}>支付服务费</button>
            <span className={msgClass(feeMsg.kind)}>{feeMsg.text}</span>
          </div>
        </section>

        <section className='card'>
          <h2 className='mb-3 text-base font-semibold text-mizan-gold2'>③ 确认放款 · 放款给卖家</h2>
          <div className='grid gap-3 sm:grid-cols-2'>
            <div>
              <label className='label'>Deal ID</label>
              <input className='input' value={dealIdInput} onChange={(e) => setDealIdInput(e.target.value)} placeholder='1' inputMode='numeric' />
            </div>
          </div>
          <div className='mt-4 flex flex-wrap items-center gap-3'>
            <button className='btn' onClick={() => void onRelease()}>放款给卖家</button>
            <span className={msgClass(releaseMsg.kind)}>{releaseMsg.text}</span>
          </div>
        </section>

        <section className='card'>
          <div className='mb-3 flex items-center justify-between'>
            <h2 className='text-base font-semibold text-mizan-gold2'>订单簿 · 链下记账</h2>
            <button className='btn-ghost' onClick={() => void refreshOrders()}>刷新</button>
          </div>
          {ordersMsg && <p className='msg-err'>{ordersMsg}</p>}
          {orders.length === 0 ? (
            <p className='msg-idle'>暂无订单</p>
          ) : (
            <ul className='flex flex-col gap-2'>
              {orders.map((o) => (
                <li key={o.id} className='rounded-lg border border-mizan-gold/20 bg-black/30 px-3 py-2 text-sm'>
                  <div className='font-semibold'>Deal #{o.dealId ?? '?'} · {o.status}</div>
                  <div className='text-xs text-mizan-muted'>买家 {short(o.buyer)} → 卖家 {short(o.seller)}</div>
                  <div className='text-xs'>{o.amount} {o.currency} · {o.createdAt}</div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className='px-4 py-6 text-center text-xs text-mizan-muted'>
        未审计示例 · 仅供测试网验证 · 平台不持有货款
      </footer>
    </div>
  );
}
