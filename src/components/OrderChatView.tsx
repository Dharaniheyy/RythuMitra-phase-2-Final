import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, MessageSquare, PackageCheck, Search, Send } from 'lucide-react';
import { Language, RequestStatus, TradeRequest, UserAccount } from '../types';
import { translateCrop, translateLocation, translateRole } from '../i18n';
import { translateVariety } from '../data/cropVarieties';
import { SpeakButton } from './SpeakButton';

interface OrderChatViewProps {
  lang: Language;
  currentUser: UserAccount;
  requests: TradeRequest[];
  initialOrderId?: string;
  onSelectOrderId?: (orderId: string) => void;
  onSendMessage: (requestId: string, text: string) => void;
  onOpenOrderInRequests: (orderId: string) => void;
}

export const OrderChatView: React.FC<OrderChatViewProps> = ({
  lang,
  currentUser,
  requests,
  initialOrderId,
  onSelectOrderId,
  onSendMessage,
  onOpenOrderInRequests,
}) => {
  const tr = (en: string, te: string, hi: string) =>
    lang === 'en' ? en : lang === 'te' ? te : hi;

  const myOrders = useMemo(
    () =>
      requests.filter(
        (r) => r.senderId === currentUser.id || r.receiverId === currentUser.id
      ),
    [requests, currentUser.id]
  );

  const [selectedId, setSelectedId] = useState<string>(
    initialOrderId || myOrders[0]?.id || ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState<boolean>(Boolean(initialOrderId));

  // Sync if parent navigates to chat with a specific orderId
  React.useEffect(() => {
    if (initialOrderId && myOrders.some((o) => o.id === initialOrderId)) {
      setSelectedId(initialOrderId);
      setMobileShowThread(true);
    }
  }, [initialOrderId, myOrders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return myOrders;
    return myOrders.filter((o) => {
      const otherName =
        o.senderId === currentUser.id ? o.receiverName : o.senderName;
      return (
        o.id.toLowerCase().includes(q) ||
        o.cropName.toLowerCase().includes(q) ||
        (o.variety || '').toLowerCase().includes(q) ||
        otherName.toLowerCase().includes(q)
      );
    });
  }, [myOrders, searchQuery, currentUser.id]);

  const activeOrder =
    myOrders.find((o) => o.id === selectedId) || filteredOrders[0] || myOrders[0];

  const handleSelectConversation = (orderId: string) => {
    setSelectedId(orderId);
    setMobileShowThread(true);
    onSelectOrderId?.(orderId);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder || !chatInput.trim()) return;
    onSendMessage(activeOrder.id, chatInput.trim());
    setChatInput('');
  };

  const statusTone = (status: RequestStatus) => {
    if (status === 'Paid' || status === 'Delivered') return 'text-[#0F3D2A] bg-[#EEF6F1] border-[#C6DFD1]';
    if (status === 'Accepted' || status === 'Picked Up') return 'text-[#0F3D2A] bg-amber-50 border-amber-200';
    if (status === 'Cancelled' || status === 'Rejected') return 'text-[#B4342A] bg-red-50 border-red-200';
    return 'text-[#C86D24] bg-[#FEF6EB] border-[#E5C298]';
  };

  const spokenSummary = activeOrder
    ? lang === 'te'
      ? `ఆర్డర్ ${activeOrder.id}. పంట ${translateCrop(activeOrder.cropName, 'te')}, ${activeOrder.quantityKg} కిలోలు, ధర కిలోకు ${activeOrder.offeredPricePerKg} రూపాయలు. స్థితి ${activeOrder.status}.`
      : lang === 'hi'
      ? `ऑर्डर ${activeOrder.id}। फसल ${translateCrop(activeOrder.cropName, 'hi')}, ${activeOrder.quantityKg} किलो, भाव ${activeOrder.offeredPricePerKg} रुपये प्रति किलो। स्थिति ${activeOrder.status}।`
      : `Order ${activeOrder.id} for ${activeOrder.quantityKg} kg ${activeOrder.cropName} at ${activeOrder.offeredPricePerKg} rupees per kg. Status is ${activeOrder.status}.`
    : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-4"
    >
      <div className="rm-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#17231C] font-display flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0F3D2A] text-amber-300 flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
            </div>
            <span>
              {tr(
                'Order Chat & Direct Messages',
                'ఆర్డర్ చాట్ & ప్రత్యక్ష సందేశాలు',
                'ऑर्डर चैट और सीधे संदेश'
              )}
            </span>
          </h2>
          <p className="text-xs text-[#5A675E] mt-0.5">
            {tr(
              'Dedicated messaging workspace for negotiating prices, pickup timings, and delivery updates.',
              'ధర చర్చలు, పికప్ సమయాలు మరియు డెలివరీ అప్‌డేట్ల కోసం ప్రత్యేక చాట్ విభాగం.',
              'भाव चर्चा, पिकअप समय और डिलीवरी अपडेट के लिए अलग चैट पेज।'
            )}
          </p>
        </div>
        {activeOrder && (
          <button
            type="button"
            onClick={() => onOpenOrderInRequests(activeOrder.id)}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 text-xs font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DFECE4] border border-[#C6DFD1] rounded-xl cursor-pointer"
          >
            <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {tr('View Order Progress', 'ఆర్డర్ స్థితి చూడండి', 'ऑर्डर प्रगति देखें')}
            </span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Conversations List */}
        <div
          className={`lg:col-span-4 rm-card rounded-2xl overflow-hidden flex flex-col max-h-[640px] ${
            mobileShowThread ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-3.5 border-b border-[#E4DEC9] bg-[#FAF8F3]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#738077]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tr(
                  'Search order ID, crop, name...',
                  'ఆర్డర్ ID, పంట, పేరు...',
                  'ऑर्डर आईडी, फसल, नाम...'
                )}
                className="w-full h-9 pl-8 pr-3 text-xs rm-input rounded-lg bg-white"
              />
            </div>
          </div>

          <div className="divide-y divide-[#E4DEC9] overflow-y-auto flex-1">
            {filteredOrders.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#5A675E]">
                {tr(
                  'No order conversations yet. Send or receive an offer to start chatting.',
                  'ఇంకా చాట్ సంభాషణలు లేవు. ఆఫర్ పంపిన లేదా అందుకున్న తర్వాత చాట్ ప్రారంభించవచ్చు.',
                  'अभी कोई चैट नहीं है। प्रस्ताव भेजने या मिलने पर चैट शुरू होगी।'
                )}
              </div>
            ) : (
              filteredOrders.map((ord) => {
                const isSelected = activeOrder?.id === ord.id;
                const otherName =
                  ord.senderId === currentUser.id ? ord.receiverName : ord.senderName;
                const otherRole =
                  ord.senderId === currentUser.id ? ord.receiverRole : ord.senderRole;
                const lastMsg = ord.messages[ord.messages.length - 1];

                return (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => handleSelectConversation(ord.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer space-y-1.5 ${
                      isSelected ? 'bg-[#EEF6F1] border-l-4 border-l-[#0F3D2A]' : 'hover:bg-[#FAF8F3]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#0F3D2A]">
                        {ord.id}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${statusTone(
                          ord.status
                        )}`}
                      >
                        {ord.status}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#17231C] truncate">
                      {translateLocation(otherName, lang)}{' '}
                      <span className="text-[11px] font-normal text-[#5A675E]">
                        ({translateRole(otherRole, lang)})
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#36443B] truncate">
                      {translateCrop(ord.cropName, lang)}
                      {ord.variety ? ` · ${translateVariety(ord.variety, lang)}` : ''} ·{' '}
                      {ord.quantityKg} kg
                    </div>
                    {lastMsg && (
                      <div className="text-[11px] text-[#5A675E] truncate">
                        {lastMsg.text}
                      </div>
                    )}
                    <div className="text-[10px] font-mono text-[#738077]">
                      {ord.messages.length}{' '}
                      {ord.messages.length === 1
                        ? tr('message', 'సందేశం', 'संदेश')
                        : tr('messages', 'సందేశాలు', 'संदेश')}
                      {lastMsg ? ` · ${lastMsg.timestamp}` : ''}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Active Conversation Thread */}
        <div
          className={`lg:col-span-8 rm-card rounded-2xl flex flex-col h-[560px] lg:h-[640px] overflow-hidden ${
            !mobileShowThread ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {activeOrder ? (
            <>
              <div className="p-4 border-b border-[#E4DEC9] bg-[#FAF8F3] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setMobileShowThread(false)}
                    aria-label={tr('Back to conversations', 'సంభాషణల జాబితాకు వెళ్ళండి', 'चैट सूची पर वापस जाएँ')}
                    className="lg:hidden min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-[#E4DEC9] bg-white cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#0F3D2A]">
                        {activeOrder.id}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${statusTone(
                          activeOrder.status
                        )}`}
                      >
                        {activeOrder.status}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-[#5A675E]">
                        {activeOrder.quantityKg.toLocaleString('en-IN')} kg @ ₹
                        {activeOrder.offeredPricePerKg}/kg
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#17231C] mt-0.5 truncate">
                      {translateLocation(
                        activeOrder.senderId === currentUser.id
                          ? activeOrder.receiverName
                          : activeOrder.senderName,
                        lang
                      )}{' '}
                      · {translateCrop(activeOrder.cropName, lang)}
                      {activeOrder.variety
                        ? ` (${translateVariety(activeOrder.variety, lang)})`
                        : ''}
                    </h3>
                  </div>
                </div>
                <SpeakButton lang={lang} text={spokenSummary} />
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-[#F7F4EE]">
                {activeOrder.messages.length === 0 ? (
                  <div className="text-center text-xs text-[#5A675E] py-10">
                    {tr(
                      'No messages yet. Start the conversation below.',
                      'ఇంకా సందేశాలు లేవు. క్రింద సందేశం పంపండి.',
                      'अभी कोई संदेश नहीं है। नीचे संदेश लिखें।'
                    )}
                  </div>
                ) : (
                  activeOrder.messages.map((msg) => {
                    const isMine = msg.senderId === currentUser.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <div className="text-[11px] text-[#5A675E] mb-1">
                          {translateLocation(msg.senderName, lang)} · {msg.timestamp}
                        </div>
                        <div
                          className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                            isMine
                              ? 'bg-[#0F3D2A] text-white'
                              : 'bg-white text-[#17231C] border border-[#E4DEC9]'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={handleSubmit}
                className="p-3.5 border-t border-[#E4DEC9] bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  aria-label="Chat message"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={tr(
                    'Write a message...',
                    'సందేశం టైప్ చేయండి...',
                    'संदेश लिखें...'
                  )}
                  className="flex-1 h-11 px-3.5 text-xs rm-input rounded-lg min-w-0"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 h-11 px-4 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tr('Send', 'పంపు', 'भेजें')}</span>
                </button>
              </form>
            </>
          ) : (
            <div className="p-10 text-center text-xs text-[#5A675E] my-auto">
              {tr(
                'Select a conversation on the left to start chatting.',
                'చాట్ చేయడానికి ఎడమవైపు ఉన్న సంభాషణను ఎంచుకోండి.',
                'चैट शुरू करने के लिए बाईं ओर से कोई बातचीत चुनें।'
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
