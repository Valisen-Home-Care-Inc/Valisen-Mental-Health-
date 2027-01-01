import CouplesPage from "@/components/CouplesPage";
import { BookPill } from "@/components/site/ui";
import { getCouplesPage } from "@/lib/couplesPages";
import { pageMetadata } from "@/lib/seo";
import { CONSULTATION_DURATION_MINUTES, COUPLES_SESSIONS } from "@/lib/therapists";

const page = getCouplesPage("mandarin-couples-therapy-ontario");

export const metadata = pageMetadata({
  path: `/${page.slug}`,
  title: page.title,
  description: page.metaDescription,
  absoluteTitle: true,
});

const fees = COUPLES_SESSIONS.map((session) => `${session.minutes} 分钟 ${session.price} 加元`).join("，");

export default function Page() {
  return (
    <CouplesPage page={page}>
      <section lang="zh-Hans" className="vs-light" aria-labelledby="zh-couples">
        <div className="vs-sec vs-stack m vs-own">
          <h2 id="zh-couples">
            用母语，把话说清楚
          </h2>
          <div className="vs-stack s">
            <p>
              同样的争吵一再发生，或者两个人越来越没有话说，都可以来谈一谈。咨询师不会评判谁对谁错，而是帮助你们放慢对话，听懂彼此真正想说的话。
            </p>
            <p>
              许多伴侣会谈到父母和公婆的期待、孩子的教育、移民后的工作和角色变化、长期两地分居，以及信任受损之后该怎么办。
            </p>
            <p>咨询通过视频进行，安大略省任何城市都可以参加。您可以使用普通话、英语，或者两种语言混合使用。也可以先一个人来。</p>
          </div>
          <h3>费用</h3>
          <p>
            伴侣咨询 {fees}，这是两个人的总费用。首次 {CONSULTATION_DURATION_MINUTES} 分钟电话沟通免费。安大略省健康保险（OHIP）不包括此项私人服务。部分附加医疗保险可能报销伴侣咨询，请先向您的保险公司确认。
          </p>
          <div className="vs-act"><BookPill href="#book" look="navy">预约免费电话</BookPill></div>
          <p>
            如果伴侣伤害、威胁或控制您，伴侣咨询通常不是合适的第一步，请先预约个人咨询。如有紧急危险，请拨打 911。
          </p>
        </div>
      </section>
    </CouplesPage>
  );
}
