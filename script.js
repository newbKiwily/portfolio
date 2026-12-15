const navLinks = [...document.querySelectorAll(".main-nav a")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const setActiveLink = () => {
  const current = sections.reduce((active, section) => {
    const rect = section.getBoundingClientRect();
    return rect.top <= 140 ? section : active;
  }, sections[0]);

  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${current.id}`);
  });
};

document.addEventListener("scroll", setActiveLink, { passive: true });
setActiveLink();

const worldScenes = [...document.querySelectorAll(".hero, .about-section, .projects-section")];
const aboutSection = document.querySelector(".about-section");
const resumePanel = document.querySelector(".profile-resume");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let worldFrame = 0;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const smoothstep = (value) => value * value * (3 - 2 * value);

const updateWorldScenes = () => {
  worldFrame = 0;

  if (reduceMotion.matches) {
    worldScenes.forEach((scene) => {
      scene.style.setProperty("--world-dim", ".08");
      scene.style.setProperty("--world-shift", "0px");
    });
    aboutSection.style.setProperty("--resume-dim", "0");
    return;
  }

  const viewportHeight = window.innerHeight;
  const fadeDistance = viewportHeight * 0.72;

  worldScenes.forEach((scene) => {
    const rect = scene.getBoundingClientRect();
    const entering = scene === aboutSection
      ? clamp((viewportHeight * 0.56 - rect.top) / (viewportHeight * 0.42), 0, 1)
      : clamp((viewportHeight - rect.top) / fadeDistance, 0, 1);
    const leaving = clamp(rect.bottom / fadeDistance, 0, 1);
    const reveal = smoothstep(Math.min(entering, leaving));
    const inactiveDim = scene.id === "intro" ? 0.86 : 0.96;
    const dim = 0.08 + (1 - reveal) * (inactiveDim - 0.08);
    const sceneCenter = rect.top + rect.height / 2;
    const isIntroTransition = scene.matches(".hero, .about-section");
    const shift = isIntroTransition ? 0 : clamp((viewportHeight / 2 - sceneCenter) * 0.045, -36, 36);

    scene.style.setProperty("--world-dim", dim.toFixed(3));
    scene.style.setProperty("--world-shift", `${shift.toFixed(1)}px`);
  });

  const resumeRect = resumePanel.getBoundingClientRect();
  const aboutRect = aboutSection.getBoundingClientRect();
  const resumeEntry = clamp(
    (viewportHeight - resumeRect.top - viewportHeight * 0.12) / (viewportHeight * 0.55),
    0,
    1,
  );
  const resumeReveal = smoothstep(resumeEntry);
  const resumeDim = 0.06 + (1 - resumeReveal) * 0.88;
  const resumeFadeTop = Math.max(0, resumeRect.top - aboutRect.top);
  aboutSection.style.setProperty("--resume-dim", resumeDim.toFixed(3));
  aboutSection.style.setProperty("--resume-fade-top", `${resumeFadeTop.toFixed(1)}px`);
};

const requestWorldUpdate = () => {
  if (worldFrame) return;
  worldFrame = window.requestAnimationFrame(updateWorldScenes);
};

document.addEventListener("scroll", requestWorldUpdate, { passive: true });
window.addEventListener("resize", requestWorldUpdate);
reduceMotion.addEventListener("change", requestWorldUpdate);
updateWorldScenes();

// 이미지 경로와 텍스트만 교체하면 프로젝트 상세 팝업을 그대로 재사용할 수 있습니다.
const revisedUml = (title, classes, fixedDirection) => ({
  title,
  routing: "elk",
  edgeStyle: "linear",
  get source() {
    const direction = fixedDirection || (window.matchMedia("(max-width: 700px)").matches ? "TB" : "LR");
    return `classDiagram\ndirection ${direction}\n${classes.trim()}`;
  },
  zoomable: true,
});

const projects = {
  "project-everwind-ai": {
    type: "Main Project",
    title: "Everwind Revised Edition with AI",
    period: "2026.11.09 ~ 개발중 / 개인 프로젝트",
    overviewTitle: "서버 권위형 게임플레이와 데이터 기반 콘텐츠 제작 파이프라인",
    overview: "서버 권위: 클라이언트가 이동을 예측하면 서버가 위치를 검증하고, 몬스터 행동·전투 피해·채집·제작 결과를 확정합니다.\n데이터 기반 제작: Unity 커스텀 에디터에서 콘텐츠를 작성하고, 클라이언트 에셋과 서버 데이터를 함께 갱신합니다. 저장·생성 후 Addressables를 자동 빌드하며, 서버 데이터는 배포 후 재시작 시 적용됩니다.",
    motivationTitle: "AI를 활용한 빠른 코드 생성을 통해 상용 MMO RPG의 워크플레이스 구축",
    motivation: "AI Agent의 코드 생성과 Codex·Unity MCP 연동을 실제 개발에 활용하는 법을 익히고 싶었습니다. 이를 바탕으로 혼자 구현하기에는 시간이 많이 드는 서버 권위 구조와 상용 MMO RPG의 콘텐츠 제작 환경을 직접 설계하고 검증해 보고자 했습니다.",
    info: [
      ["개발 기간", "2026.11.09 ~ 개발중"],
      ["구성", "개인 프로젝트"],
      ["엔진", "Unity 6000.3.28f1"],
      ["서버", "C++20, WinSock2 IOCP"],
      ["데이터베이스", "MySQL / MariaDB"],
      ["활용 AI", "Codex & Unity MCP"],
    ],
    images: [
      { src: "assets/everwind-revised-login.png", alt: "EverWind Revised Edition 로그인 화면" },
      { src: "assets/everwind-revised/co-op.webp", alt: "두 플레이어가 함께 거미를 공격하는 장면" },
      { src: "assets/everwind-revised/stats.webp", alt: "공격력, 방어력, 이동 속도와 스킬 레벨을 조정하는 스탯 창" },
    ],
    architectureOverview: {
      title: "전체 시스템 흐름과 책임 경계",
      flow: [],
      diagram: {
        title: "EVERWIND REVISED EDITION 전체 시스템 데이터 흐름",
        direction: "LR",
        routing: "elk",
        edgeStyle: "linear",
        zoomable: true,
        dataFlowLayout: {
          positions: {
            PlayerServerTransmitter: [0, 0],
            NetworkClient: [1, 0],
            ClientPacketMethod: [2, 0],
            ServerTransmitterManager: [3, 0],
            Session: [1, 2],
            IOCPServer: [2, 2],
            ServerPacketMethod: [3, 2],
            MapManager: [4, 2],
            GameplayProcessor: [5, 2],
            EverWindEditors: [6, 0],
            Addressables: [7, 0],
            ServerContentFiles: [6, 1],
            Queries: [3, 3],
            DBManager: [6, 3],
            MariaDB: [7, 3]
          },
          transmitter: "PlayerServerTransmitter",
          receiver: "ServerTransmitterManager",
          processor: "GameplayProcessor"
        },
        groups: [
          {
            title: "Unity Client",
            nodes: ["PlayerServerTransmitter", "NetworkClient", "ClientPacketMethod", "ServerTransmitterManager"]
          },
          {
            title: "C++ IOCP Server",
            nodes: ["Session", "IOCPServer", "ServerPacketMethod", "MapManager", "GameplayProcessor", "Queries"]
          },
          {
            title: "Unity Content Editor",
            nodes: ["EverWindEditors", "Addressables", "ServerContentFiles"]
          },
          {
            title: "Database",
            nodes: ["DBManager", "MariaDB"]
          }
        ],
        relations: [
          ["PlayerServerTransmitter", "data", "NetworkClient", "행동·이동 요청"],
          ["NetworkClient", "exchange", "Session", "TCP 요청 / 응답·이벤트"],
          ["NetworkClient", "data", "ClientPacketMethod", "수신 패킷 해석"],
          ["ClientPacketMethod", "data", "ServerTransmitterManager", "인게임 결과 분배"],
          ["ServerTransmitterManager", "data", "PlayerServerTransmitter", "엔티티 결과 적용"],
          ["Session", "data", "IOCPServer", "수신 완료"],
          ["IOCPServer", "data", "ServerPacketMethod", "패킷 분배"],
          ["ServerPacketMethod", "data", "Session", "인증 응답"],
          ["ServerPacketMethod", "exchange", "Queries", "조회·저장 / 조회 결과"],
          ["Queries", "exchange", "DBManager", "SQL 실행 / 결과"],
          ["DBManager", "exchange", "MariaDB", "데이터 읽기·쓰기"],
          ["ServerPacketMethod", "data", "MapManager", "요청을 게임 큐에 등록"],
          ["MapManager", "data", "GameplayProcessor", "게임 스레드에서 검증·처리"],
          ["GameplayProcessor", "data", "Session", "확정 결과 전송"],
          ["EverWindEditors", "data", "Addressables", "에셋 저장·자동 빌드"],
          ["EverWindEditors", "data", "ServerContentFiles", "정의·맵 파일 갱신"],
          ["ServerContentFiles", "data", "MapManager", "서버 시작 시 로드"]
        ]
      },
    },
    coreFeatures: [
      {
        title: "클라이언트가 제안하고 서버가 확정하는 게임플레이",
        explainer: "assets/everwind-revised/explainers/authority.webp",
        summary: "기존 EverWind에서는 특정 플레이어의 클라이언트가 몬스터를 움직였고, 제작창이 직접 재료를 차감했습니다. 이제 서버가 요청을 검증하고 몬스터 행동과 보상을 확정한 뒤 같은 맵에 필요한 상태를 전파합니다.",
        keywords: ["서버 권위", "클라이언트 예측"],
        aiStory: "두 플레이어가 같은 몬스터를 보고 있을 때, 어느 쪽의 화면이 판정 기준이 되어야 할까? 이 질문에서 시작했습니다. Codex와 기존 이동·공격·제작 코드를 따라가며 실제로 위치, HP, 아이템 수량을 바꾸는 곳을 찾았습니다. 저는 입력에 바로 반응해야 하는 동작과 서버의 승인을 기다려야 하는 결과를 구분했고, AI는 그 기준에 맞춰 C# 요청부와 C++ 처리부를 함께 수정했습니다.",
        diagram: revisedUml("서버의 월드 소유 관계와 요청 처리 책임", `
          MapManager *-- GameplayProcessor : 게임 처리기
          MapManager *-- Map : 맵 관리
          Map o-- Actor : 개체 공유
          Player --|> Actor
          Monster --|> Actor
          GameplayProcessor ..> Player : 요청 처리
          GameplayProcessor ..> Monster : 행동 갱신`),
        why: "기존에는 몬스터를 담당하는 클라이언트가 이동과 공격을 계산했습니다. 제작창도 직접 재료를 빼고 결과물을 넣었습니다. 여러 사람이 같은 필드를 공유하려면 누가 화면을 보고 있는지와 관계없이 서버가 월드 상태와 보상을 일관되게 결정해야 했습니다.",
        details: [
          ["이동", "Unity에서 먼저 움직여 입력 지연을 줄입니다. 서버는 모든 이동 요청에 대해 직전 위치에서 이동할 수 있는 거리와 경로를 검사하고, 거절한 경우 확정 위치를 돌려줍니다."],
          ["전투", "서버가 몬스터를 직접 갱신합니다. 플레이어가 범위 공격 후보를 보내도 서버가 행동과 보고 시점을 확인하고, 타격 조건을 통과한 대상에만 피해를 적용합니다."],
          ["생산", "채집·제작 요청의 승인과 보상 지급을 분리했습니다. 완료 시점에 점유나 재료를 다시 확인한 후에만 서버 인벤토리를 변경합니다."],
          ["전송 범위", "행동과 피격처럼 주변 사람이 봐야 하는 변화는 같은 맵에 전파합니다. 거절 응답과 인벤토리 수량처럼 개인에게 필요한 정보는 해당 세션에 보냅니다."],
        ],
        tradeoff: "범위 공격의 최초 후보 탐지는 Unity가 맡습니다. 서버가 보고된 후보를 검증해 피해를 확정하지만, Unity의 모든 물리 연산을 서버에서 재현하지는 않습니다.",
      },
      {
        title: "파일 기반 패치 구조",
        explainer: "assets/everwind-revised/explainers/patch.webp",
        summary: "게임 규칙과 맵 배치를 서버 파일로 분리했습니다. 서버는 시작할 때 파일을 검증하고, 새 규칙으로 계산한 플레이 결과와 성장 화면에 필요한 설정을 클라이언트에 전달합니다.",
        keywords: ["데이터 기반 설계", "파일 유효성 검사", "영속성"],
        aiStory: "운영 중 스킬 랭크 상한을 낮추면 이미 상한을 넘긴 캐릭터는 어떻게 될까? 저는 기존 투자분을 보존하고 다음 투자부터 새 기준을 적용하기로 했습니다. Codex에 서버 코드의 상수와 DB 조회, Unity 성장창의 계산식을 함께 추적하도록 요청했습니다. 그 결과를 바탕으로 파일로 옮길 규칙과 DB에 남길 기록을 구분하고, 규칙을 바꿔도 기존 계정의 투자 기록이 유지되는지 확인했습니다.",
        diagram: revisedUml("서버의 공통 정의와 성장 규칙 참조 관계", `
          ServerApplication *-- MapManager : 월드 관리
          ServerApplication ..> GameDataFile : 정의 파일 로드
          GameDataFile ..> GameDataHub : 생성
          MapManager *-- GameDataHub : 공통 정의 보관
          GameDataHub *-- GrowthRules : 성장 설정
          GameDataHub *-- Recipe : 제작법`),
        why: "제작법이나 부활 대기 시간을 조정할 때마다 서버 코드를 수정하고 클라이언트에서 같은 수치를 찾아 고치는 작업을 줄이고 싶었습니다. 운영자가 공통 규칙을 파일에서 변경해도 캐릭터별 성장 이력은 그대로 유지되도록 저장 위치를 분리했습니다.",
        details: [
          ["공통 규칙", "GameData.ewdata에 아이템·제작법·스킬·몬스터 정의를 모았습니다. 코드에 있던 전투·부활 규칙 8개와 성장 규칙 11개도 이 파일로 옮겼습니다."],
          ["맵과 계정 데이터", "MapData에는 지형 높이와 장애물, 스폰 위치를 저장합니다. 각 맵은 몬스터 등의 공통 정의를 ID로 참조합니다. 계정별 인벤토리와 성장 기록은 DB에서 관리합니다."],
          ["서버 시작 시 검증", "GameDataFile이 필수 값 누락, ID 중복, 허용 범위와 참조 관계를 검사합니다. 오류가 있으면 서버 초기화를 중단합니다. 검증을 통과한 정의는 MapManager가 GameDataHub에 보관해 모든 맵에서 공유합니다."],
          ["성장 화면 반영", "서버는 S2C_GAME_RULES로 레벨·스킬 랭크·이동 속도 상한과 이동 속도 증가량 등을 전달합니다. 성장창은 이 값으로 투자 결과를 미리 보여주고, 실제 투자는 서버가 검증한 뒤 확정합니다."],
        ],
        tradeoff: "변경한 파일을 서버에 배포한 뒤 재시작해야 새 규칙이 적용됩니다. 클라이언트에 전달할 규칙이 늘어나 패킷 형식이 바뀌면 서버와 클라이언트 코드도 함께 갱신해야 합니다.",
      },
      {
        title: "Unity 커스텀 에디터를 활용한 콘텐츠 추가 및 자동 빌드",
        explainer: "assets/everwind-revised/explainers/editor.webp",
        summary: "Unity에서 맵·엔티티·아이템·제작법·스킬을 편집하고 저장하면 같은 입력값으로 클라이언트 에셋과 서버 패치 파일을 갱신한 뒤 Addressables 빌드를 자동으로 실행합니다.",
        keywords: ["커스텀 에디터", "ScriptableObject", "Addressables"],
        aiStory: "스킬의 타격 시점을 바꿀 때 Unity 에셋과 서버 파일에 같은 값을 두 번 입력하면 판정과 연출이 어긋날 수 있었습니다. Codex와 함께 서버가 타격 시간을 읽는 곳과 Unity가 스킬을 재생하는 코드를 추적했습니다. 저는 편집기에서 한 번만 입력할 항목과 각 파일에 기록할 값을 정하고, AI와 함께 편집기별 저장 코드에 공통 빌드 함수를 연결했습니다.",
        diagram: revisedUml("Unity 편집기별 생성 코드와 공통 빌드 의존성", `
          MapEditorExport <.. MapEditorWindow : 맵 내보내기
          SkillEditorGenerate <.. SkillEditorWindow : 스킬 생성
          ItemRecipeEditorGenerate <.. ItemRecipeEditorWindow : 아이템과 제작법 생성
          MapEditorWindow ..> EntityEditorGenerate : 빌드
          SkillEditorWindow ..> EntityEditorGenerate : 빌드
          ItemRecipeEditorWindow ..> EntityEditorGenerate : 빌드
          EntityEditorWindow ..> EntityEditorGenerate : 생성과 빌드`),
        why: "서버의 패치 파일 형식을 정한 뒤에는 콘텐츠 제작자가 파일 구조를 몰라도 작업을 끝낼 수 있게 하고 싶었습니다. Unity에서 콘텐츠를 저장하는 한 번의 작업으로 서버 데이터와 클라이언트 에셋을 함께 갱신하고, 수동 빌드를 빠뜨려 이전 번들이 실행되는 문제도 줄였습니다.",
        details: [
          ["콘텐츠 편집", "맵 편집기는 작업 씬의 배치를 외형 프리팹과 서버 맵 파일로 내보냅니다. 엔티티 편집기에서는 모델과 능력치를 설정하고, 아이템·제작법 편집기에서는 카탈로그에서 고른 재료와 결과물을 아이템 ID로 연결합니다."],
          ["스킬 생성", "타격 시점과 랭크별 쿨타임을 편집하고 Generate를 누르면 스킬 ScriptableObject와 카탈로그를 갱신합니다. 같은 값으로 GameData.ewdata의 skillhit과 skillrank 행을 다시 작성합니다. 편집 중 다른 작업이 서버 파일을 변경했다면 덮어쓰기를 중단합니다."],
          ["자동 빌드와 재시도", "에셋과 서버 파일을 저장한 뒤 각 편집기가 EntityEditorGenerate.BuildContent를 호출해 Addressables 콘텐츠를 빌드합니다. 빌드가 실패해도 저장 결과는 유지되므로 Rebuild Addressables 메뉴에서 빌드만 다시 실행할 수 있습니다."],
          ["결과 검증", "기본 공격을 편집기로 다시 생성해 등록과 빌드를 확인했습니다. 맵 저장 후에는 빌드가 한 번만 실행되는지 확인하고, 작업 씬과 실행 번들에서 나무 61개의 좌표를 대조했습니다."],
        ],
        tradeoff: "자동화 범위는 서버 파일 갱신과 클라이언트 번들 빌드까지입니다. 서버 배포와 재시작은 별도로 진행합니다. 엔티티와 아이템·제작법 편집기는 원본을 변경하지 않는 검사까지만 진행했습니다.",
      },
      {
        title: "책임 연쇄 패턴으로 구성한 요청별 검증 체인",
        explainer: "assets/everwind-revised/explainers/chain.webp",
        summary: "기존 서버는 이동 패킷을 해석하면서 플레이어 위치까지 바꿨습니다. 이제 게임 스레드에서 요청마다 필요한 검사기를 연결하고, 모든 검사를 통과한 뒤에만 상태를 변경합니다.",
        keywords: ["책임 연쇄 패턴", "유효성 검사"],
        aiStory: "채집 버튼을 누른 순간에는 자원이 비어 있어도 서버가 요청을 처리하기 전에 다른 플레이어가 먼저 점유할 수 있습니다. 저는 이런 경우를 기준으로 AI와 검사 시점과 순서를 검토했습니다. 여러 요청에서 반복되는 조건은 검사기로 분리하고, 각 처리 함수에서 어떤 순서로 검사하는지 바로 읽을 수 있게 했습니다. AI에는 C#과 C++의 패킷 필드와 크기를 대조하고 잘못된 요청이 거절되는지 확인하는 작업도 맡겼습니다.",
        diagram: revisedUml("검증 체인의 소유 관계와 이동·채집 검사기의 상속 구조", `
          GameplayProcessor ..> Validation : 요청별 체인 구성
          Validation *-- Validator : 첫 검사기
          Validator *-- Validator : 다음 검사기
          Validator ..> ValidationContext : 검사 대상 참조
          Validator <|-- ActionIdleValidator
          Validator <|-- MovementGeometryValidator
          Validator <|-- ResourceAvailabilityValidator`),
        why: "이동과 채집은 모두 다른 행동을 수행 중인지 확인해야 합니다. 이후 이동은 경로와 거리를, 채집은 자원의 존재와 점유 상태를 확인합니다. 공통 검사를 재사용하면서도 요청별로 순서를 바꿀 수 있도록 책임 연쇄 패턴(Chain of Responsibility)을 적용했습니다.",
        details: [
          ["수신과 실행", "IOCP 수신부에서 Session이 TCP 프레임을 조립하고 PacketMethod가 헤더 ID와 본문 크기를 확인합니다. 전용 패킷을 복사해 MapManager의 작업 큐에 넣고, 게임 스레드에서 처리할 때 현재 플레이어와 맵, 요청, 서버 시각을 ValidationContext로 묶습니다."],
          ["체인 구성", "GameplayProcessor의 각 요청 처리 함수가 Validation::Chain()으로 독립된 체인을 만들고 Then<T>()로 검사기를 연결합니다. Validation이 첫 검사기를, 각 검사기가 다음 검사기를 std::unique_ptr로 소유합니다. 한 요청의 검사 순서가 다른 요청에 영향을 주지 않습니다."],
          ["실패 처리", "Validator::Check()는 자신의 Validate()가 성공한 경우에만 다음 검사기에 같은 컨텍스트를 넘깁니다. 실패하면 그 오류를 즉시 반환합니다. 검사기가 하나도 없는 체인도 BadRequest로 거절합니다."],
          ["이동 요청", "이동 순번, 행동 가능 상태, 지형과 벽, 허용 이동 거리, 튜토리얼 제한 순으로 검사합니다. 벽을 통과하는 경로라면 그 단계에서 중단하므로 서버 좌표와 남은 이동 가능 거리가 그대로 유지됩니다."],
          ["채집 요청", "다른 행동을 하는지, 비전투 상태인지, 자원이 존재하는지, 도달 가능한 거리인지, 점유할 수 있는지를 확인합니다. 검사를 모두 통과한 뒤 처리 함수가 TryReserve()로 자원 예약에 성공해야 채집을 시작합니다."],
          ["완료 판정", "채집이 끝날 때는 이미 행동 중이므로 시작 조건을 그대로 적용할 수 없습니다. GameplayProcessor가 거리와 점유자, 잔량을 다시 확인하고 수확에 성공한 경우에만 인벤토리를 갱신합니다."],
          ["검증 결과", "검사 중 하나가 실패하면 다음 검사기를 실행하지 않는지, 맵을 옮긴 뒤 이전 맵의 요청이 도착하면 거절하는지 확인했습니다."],
        ],
      },
      {
        title: "AI가 생성한 서버 클라이언트 코드 간소화",
        explainer: "assets/everwind-revised/explainers/packet.webp",
        summary: "AI에 코드 생성을 위임하면서 제가 의도하지 않은 중간 클래스와 변환 로직이 늘어났습니다. 이동 요청 하나를 직접 따라가며, Unity가 만든 전용 패킷을 C++ 처리 함수에서 바로 사용할 수 있도록 구조를 정리했습니다.",
        keywords: ["리팩터링", "패킷 직렬화", "책임 분리"],
        aiStory: "기능은 동작했지만 이동 패킷의 필드 하나를 바꾸려 해도 어디까지 고쳐야 할지 바로 파악하기 어려웠습니다. 저는 AI에 기존 송수신 경로와 각 타입의 사용처를 대조하도록 맡겼습니다. 그 결과를 보며 같은 값을 다른 객체에 옮겨 담기만 하는 단계는 걷어내고, 요청을 보낸 곳부터 서버가 상태를 바꾸는 곳까지 제가 직접 추적할 수 있도록 정리했습니다.",
        diagram: revisedUml("간소화 후 Unity와 C++이 공유하는 이동 패킷 형식", `
          PlayerServerTransmitter ..> PKT_C2S_MOVE_REQUEST : Unity에서 생성
          PacketMethod ..> PKT_C2S_MOVE_REQUEST : 서버에서 해석
          PacketMethod --> MapManager : 작업 등록
          MapManager *-- GameplayProcessor : 처리기 소유
          GameplayProcessor ..> PKT_C2S_MOVE_REQUEST : 이동 값 참조`),
        why: "AI로 기능을 빠르게 추가할수록 한 가지 변경이 여러 파일에 걸쳐 중복되는 경우가 생겼습니다. 제가 직접 수정하고 결과를 설명할 수 있는 범위로 코드를 줄이기 위해 각 단계가 실제로 어떤 판단을 하는지 확인했습니다.",
        details: [
          ["변경 전", "Unity는 위치와 이동 순번을 공통 Request에 넣었습니다. PacketMethod가 RequestKind를 보고 다시 이동 패킷으로 변환했고, C++ 서버는 수신한 값을 공통 Request에 옮겨 처리 함수로 넘겼습니다. 응답도 공통 Event에서 전용 패킷으로 변환했습니다."],
          ["Unity 송신", "PlayerServerTransmitter가 위치·순번·보정 세대를 PKT_C2S_MOVE_REQUEST에 바로 담습니다. NetworkClient는 요청 ID와 맵 세대를 기록합니다. 요청 종류마다 공통 객체를 다시 해석하던 분기를 제거했습니다."],
          ["C++ 서버", "PacketMethod가 헤더 ID와 본문 크기를 확인한 뒤 전용 구조체로 복사합니다. GameWork가 이 값을 보관하고 MapManager의 게임 스레드에서 HandleMoveRequest에 전달합니다. 응답도 전용 PKT_S2C 구조체에 직접 작성합니다."],
          ["Unity 수신", "수신 종류는 PacketType으로 구분하고 기존 ServerMessage를 화면과 개체에 전달합니다. AI가 제안한 개체별 수신 인터페이스는 기존 송수신기와 역할이 겹쳐 추가하지 않았습니다."],
          ["검증 책임", "여러 조건을 순서대로 확인하는 클라이언트 요청에는 검증 체인을 유지했습니다. 서버가 직접 판단하는 타격·채집 완료·제작 완료 조건은 GameplayProcessor에 모아 결과를 적용하는 곳에서 확인할 수 있게 했습니다."],
          ["호환성 확인", "전환 당시 C#과 C++의 요청 24종과 응답 22종에서 필드와 크기를 대조했습니다. 후속 정리 뒤에는 기존 패킷 자료 46건의 바이트가 일치하는지 확인했습니다."],
        ],
      },
    ],
    otherFeaturesNote: "기존 EverWind에서 구조나 동작 방식을 바꾼 시스템을 중심으로 정리했습니다.",
    otherFeatures: [
      {
        title: "입력은 즉시 반영하고 이동 경로는 매번 검증",
        explainer: "assets/everwind-revised/explainers/movement.webp",
        summary: "기존 서버는 클라이언트가 보낸 좌표를 세션에 저장하고 같은 맵에 전달했습니다. 이제 서버가 이동 경로와 거리를 검사하고, 요청을 거절하면 클라이언트에 확정 위치를 돌려줍니다.",
        keywords: ["클라이언트 예측", "위치 보정"],
        aiStory: "서버가 이동을 검사한다는 설명만으로는 부족했습니다. 제가 확인하고 싶었던 건 클라이언트가 벽에 닿았다고 알려주지 않아도 서버가 막을 수 있느냐는 점이었습니다. AI와 로컬 예측과 서버 검사 경로를 나누고, 통과 가능한 채집물 뒤에 벽이 있는 상황도 검사했습니다.",
        diagram: revisedUml("Unity의 이동 예측과 C++ 서버의 이동 검사", `
          MovementMotor --> PlayerServerTransmitter : 이동 요청 생성
          PlayerServerTransmitter ..> MovementMotor : 위치 보정
          GameplayProcessor ..> MovementGeometryValidator : 경로 검사
          GameplayProcessor ..> MovementBudgetValidator : 허용 거리 검사
          MovementGeometryValidator --|> Validator
          MovementBudgetValidator --|> Validator`),
        why: "매번 응답을 기다리면 내 캐릭터의 조작이 늦어집니다. 반대로 최종 좌표만 확인하면 벽 너머로 이동한 경로를 놓칠 수 있습니다. 입력 반응과 이동 가능 여부를 서로 다른 시점에 처리했습니다.",
        details: [
          ["Unity", "MovementMotor가 BoxCastAll 결과에서 플레이어·몬스터·채집물을 제외하고 가장 가까운 장애물을 찾습니다. 선택과 채집에 쓰는 콜라이더는 유지했습니다."],
          ["서버", "이동 순번과 행동 상태를 확인한 뒤 지형 높이, 벽, 맵 경계와 허용 이동 거리를 검사합니다. 통과한 요청만 위치와 남은 이동 가능 거리에 반영합니다."],
          ["응답 처리", "PlayerServerTransmitter가 이동 순번과 보정 세대를 관리합니다. 원격 개체는 서버의 최신 목표 위치로 보간합니다."],
        ],
        tradeoff: "클라이언트는 지면 콜라이더를, 서버는 높이 표본과 장애물의 평면 영역을 사용합니다. 두 지형 표현의 차이로 위치 보정이 발생할 수 있습니다.",
      },
      {
        title: "몬스터 소유 플레이어를 없앤 서버 시뮬레이션",
        explainer: "assets/everwind-revised/explainers/monster.webp",
        summary: "기존에는 소유 플레이어가 몬스터의 이동과 공격을 계산했습니다. 이제 서버가 배회부터 공격·사망·재생성까지 결정하고 Unity는 확정된 상태를 보간해 보여줍니다.",
        keywords: ["위치 보간", "몬스터 AI", "서버 권위"],
        aiStory: "기존 EnemyNetworkSync에는 내가 소유자인지에 따라 직접 움직이거나 남의 좌표를 따라가는 분기가 있었습니다. 저는 몬스터의 판단 주체를 서버 하나로 고정했습니다. AI와 기존 행동 조건을 Monster에 모으고, 클라이언트에는 다시 등장했을 때 이전 피격 동작이 남지 않도록 초기화 코드를 연결했습니다.",
        diagram: revisedUml("서버 몬스터의 상속 구조와 갱신 책임", `
          Actor <|-- Monster
          IDamageable <|.. Monster
          Map o-- Actor : 개체 공유
          GameplayProcessor ..> Monster : 행동과 재생성 관리
          Monster ..> Skill : 공격 조건 참조`),
        why: "같은 맵에서 누가 몬스터를 먼저 만났는지가 공격이나 재생성의 기준이 되지 않도록 했습니다. 서버가 관리하는 몬스터의 생명주기와 Unity 오브젝트를 생성하고 숨기는 시점도 분리했습니다.",
        details: [
          ["판단", "Monster가 배회와 추적, 공격 가능 여부를 판단합니다. 서버는 종류 정의에서 읽은 공격 스킬과 주기를 사용하고 피해와 사망을 처리합니다."],
          ["재생성", "리스폰 주기를 맵의 개별 배치에서 몬스터 종류 정의로 옮겼습니다. 같은 종류는 설정을 공유하고 0초는 재생성을 끄는 값으로 사용합니다."],
          ["외형 재사용", "WorldLoader는 퇴장한 개체를 같은 맵 안에 비활성 상태로 보관합니다. ID와 종류가 같으면 위치·HP·행동·보간·Animator를 초기화합니다. 맵을 떠날 때는 보관한 객체도 정리합니다."],
        ],
      },
      {
        title: "범위 스킬의 후보 탐지와 실제 피해 판정 분리",
        explainer: "assets/everwind-revised/explainers/area.webp",
        media: {
          src: "assets/everwind-revised/explosion.mp4",
          poster: "assets/everwind-revised/explosion.webp",
          title: "5번 스킬 Explosion으로 여러 몬스터를 동시에 공격하는 장면",
        },
        summary: "기존에는 범위 스킬이 Unity에서 찾은 대상마다 피해를 계산했습니다. 이제 Unity는 타격별 후보를 보내고, 서버가 행동과 거리, 보고 시점을 확인해 피해를 확정합니다.",
        keywords: ["OverlapSphere"],
        aiStory: "제가 만들고 싶었던 건 시전자 주변에 터지는 기술과 선택한 몬스터 위치에 남는 기술이었습니다. AI와 생성 기준을 두 가지로 확장한 뒤, 판정용 구체와 파티클의 기준점을 따로 편집하도록 했습니다. 이펙트를 보기 좋게 옮겨도 판정 범위는 유지돼야 했습니다.",
        diagram: revisedUml("범위 탐지와 타격별 후보를 관리하는 클래스", `
          SkillDefinition <|-- RangedSkill
          AttackAction --> SkillDefinition : 공유 스킬 참조
          AttackAction --> SkillRangeDetector : 이번 시전의 탐지 객체
          SkillDefinition ..> SkillRangeDetector : 후보 탐지
          GameplayProcessor ..> Action : 타격별 후보 저장`),
        why: "클라이언트에서 여러 구체가 한 몬스터와 겹쳐도 한 타격에 피해를 여러 번 주면 안 됩니다. 반면 다음 타격 순서에 같은 대상이 들어오면 다시 피해를 줄 수 있어야 합니다.",
        details: [
          ["탐지", "스킬 편집기에서 시전자 또는 대상 기준의 중심과 각 구체의 반경을 지정합니다. Unity는 OverlapSphere로 찾은 대상의 중복을 제거해 타격 순서와 함께 보고합니다."],
          ["보고 검사", "서버에서 AttackAction, AttackReportSkill, AttackReportTiming 검사기를 차례로 실행합니다. 통과한 대상 ID는 타격 순서별로 나눠 보관합니다."],
          ["피해 확정", "CheckImpact가 시전자와 대상의 생존, 같은 맵 여부, 승인된 중심에서의 거리와 몬스터 여부를 확인합니다. 실제 HP는 서버가 변경합니다."],
        ],
        tradeoff: "서버는 클라이언트가 보내지 않은 후보까지 독립적으로 탐색하지 않습니다. 보고된 대상이 서버의 허용 범위에 있는지를 검사합니다.",
      },
      {
        title: "채집 점유와 제작 보상을 완료 시점에 재검사",
        explainer: "assets/everwind-revised/explainers/craft.webp",
        media: {
          src: "assets/everwind-revised/craft.mp4",
          poster: "assets/everwind-revised/craft.webp",
          title: "채집한 재료와 제작한 왕관을 인벤토리에서 확인하고 장착하는 과정",
        },
        summary: "기존에는 제작창이 인벤토리의 재료와 결과물을 직접 바꿨습니다. 이제 서버가 채집 점유와 제작 재료를 완료 시점에 다시 검사하고 보상을 지급합니다.",
        keywords: ["자원 예약", "완료 시점 재검증"],
        aiStory: "기존 CraftUI에서 재료를 차감한 직후 결과물을 넣던 코드를 출발점으로 삼았습니다. AI와 함께 시작 직후 취소하거나, 채집 도중 대상에서 멀어지거나, 같은 요청이 반복되는 경우를 나눴습니다. 제가 정한 기준은 승인 응답을 받았다는 이유만으로 아이템을 지급하지 않는 것이었습니다.",
        diagram: revisedUml("채집물·제작법·인벤토리를 다루는 서버 클래스", `
          Actor <|-- Resource
          Actor <|-- Player
          GameplayProcessor ..> Resource : 점유와 잔량 검사
          GameplayProcessor ..> Player : 인벤토리 변경
          GameplayProcessor ..> Recipe : 재료와 결과 수량 참조`),
        why: "채집물은 여러 사람이 접근하지만 보상은 점유한 사람에게만 돌아가야 합니다. 제작 역시 버튼을 누른 뒤 시간이 지나므로 실제 소비 순간에 유효한 재료를 기준으로 삼았습니다.",
        details: [
          ["채집", "완료 시 자원이 같은 맵에 남아 있는지, 거리와 점유자, 잔량이 유효한지 확인합니다. Harvest가 성공한 뒤 아이템을 넣고 자원 상태를 갱신합니다."],
          ["제작", "서버 제작법에서 필요한 모든 재료의 수량을 먼저 확인합니다. 하나라도 부족하면 중단하고, 충족하면 재료를 차감한 뒤 정해진 개수만큼 결과물을 지급합니다."],
          ["진행도", "서버에서 지급한 아이템에 연결된 채집·제작 키로 퀘스트 진행을 기록합니다. UI는 서버가 보낸 수량으로 갱신합니다."],
        ],
      },
      {
        title: "서버의 맵 정보 수신과 Unity의 플레이 준비 분리",
        explainer: "assets/everwind-revised/explainers/map.webp",
        summary: "기존에는 DataCenter에 모은 정보를 SceneLoader가 월드에 전달했습니다. 이제 맵별로 서버 정보 수신과 Addressables 로딩 완료를 구분하고, 개체 생성까지 마친 뒤 플레이를 시작합니다.",
        keywords: ["스냅샷", "비동기 로딩", "Addressables"],
        aiStory: "접속 성공 로그만으로는 실제 캐릭터가 보이는지 알 수 없었습니다. AI와 확인 지점을 로그인, 맵 수신, 외형 로드, 스폰, 로그아웃으로 나눴습니다. 실제 로그인 후 개체가 생성되는지와 종료 후 남은 에셋 핸들까지 확인했습니다.",
        diagram: revisedUml("맵의 네트워크 상태와 에셋을 참조하는 클래스", `
          ContainerInMap --> NetworkClient : 통신 참조
          ContainerInMap --> WorldLoader : 월드 생성 요청
          WorldLoader --> ContainerInMap : 맵 정보 참조
          ContainerInMap ..> Addressables : 에셋 로드`),
        why: "서버가 내려준 개체 ID와 위치가 있어도 Unity가 사용할 프리팹이 준비되지 않으면 화면에 배치할 수 없습니다. 통신과 에셋 로딩의 완료 조건을 따로 관리했습니다.",
        details: [
          ["수신", "PacketMethod가 해석한 정보를 메인 스레드로 전달합니다. ContainerInMap이 현재 맵의 스냅샷과 비동기 에셋 준비를 관리합니다."],
          ["전환", "WorldLoader가 씬을 전환하고 실제 개체를 생성합니다. 공통 에셋은 접속 동안 재사용하며 맵이 바뀌면 맵별 핸들과 세대를 갱신합니다."],
          ["확인", "실제 접속 검사에서 로컬 플레이어와 몬스터의 생성, 부활과 이동 승인을 확인했습니다. 로그아웃하고 로그인 화면에 돌아온 뒤 공통·맵 핸들은 모두 0개였습니다."],
        ],
      },
    ],
    troubleshooting: [
      {
        title: "저장한 검과 나무가 게임 화면에 반영되지 않는 문제",
        explainer: "assets/everwind-revised/explainers/bundle.webp",
        problem: "프리팹에는 검이 연결돼 있었고 작업 씬에서 옮긴 나무도 저장돼 있었습니다. 게임을 실행하면 검이 보이지 않고 나무는 이전 위치에 남았습니다.",
        solutionLabel: "원인과 해결 방법",
        solution: "프리팹을 저장해도 게임은 이전에 빌드한 Addressables 번들을 읽고 있었습니다. 편집기에서 저장이나 생성을 마치면 번들을 자동으로 다시 빌드하도록 연결했습니다.",
        keywords: ["Addressables", "에셋 번들", "빌드 자동화"],
        aiStory: "검이 잘못된 위치에 붙은 걸까, 아예 생성되지 않은 걸까? AI와 실행 번들에서 생성한 캐릭터를 검사하니 원본 프리팹에 있던 검이 빠져 있었습니다. 나무에서도 같은 문제가 반복되자 편집 후 빌드를 빠뜨릴 수 없도록 저장 절차를 바꿨습니다.",
        diagram: revisedUml("저장한 콘텐츠와 실행 번들을 연결하는 빌드 코드", `
          MapEditorWindow ..> MapEditorExport : 씬과 맵 데이터 저장
          MapEditorWindow ..> EntityEditorGenerate : 저장 후 빌드
          EntityEditorWindow ..> EntityEditorGenerate : 생성 후 빌드
          EntityEditorGenerate ..> AddressableAssetSettings : 번들 생성`),
        why: "원본을 다시 열어 보는 검사로는 기존 빌드를 사용하는 Play Mode의 결과를 보장할 수 없었습니다. 실제 게임이 읽는 데이터를 검증 대상으로 삼았습니다.",
        details: [
          ["원인", "기존 빌드 사용 모드에서는 프리팹을 저장해도 이미 만들어진 번들의 내용이 바뀌지 않습니다."],
          ["수정", "맵·엔티티·스킬·아이템 및 제작법의 저장과 생성 뒤에 빌드를 연결했습니다. 저장 실패와 빌드 실패를 구분해 재시도할 때 중복으로 생성할 필요가 없도록 했습니다."],
          ["재검증", "재빌드한 번들로 로컬·원격 캐릭터 생성 경로에서 검 한 개와 손·등 전환을 확인했습니다. 맵은 작업 씬과 번들의 나무 61개 좌표를 비교했습니다."],
        ],
      },
      {
        title: "첫 타격 전에 취소해도 쿨타임이 표시되는 문제",
        explainer: "assets/everwind-revised/explainers/cooldown.webp",
        problem: "서버에서는 첫 적중 전에 공격을 취소하면 쿨타임이 시작되지 않았습니다. 그런데 실제 플레이에서는 스킬 버튼에 대기 시간이 남았습니다.",
        solutionLabel: "원인과 해결 방법",
        solution: "서버는 첫 적중부터 쿨타임을 계산했지만 클라이언트는 시전 직후부터 시간을 따로 기록했습니다. 이 로컬 캐시를 제거하고 버튼에 서버가 확정한 남은 시간만 표시했습니다.",
        keywords: ["서버 권위", "상태 동기화"],
        aiStory: "AI가 서버와 PlayerProgression을 수정한 뒤 제가 다시 플레이하니 같은 문제가 남았습니다. 이번에는 스킬 버튼에 표시되는 시간이 어디서 왔는지 거꾸로 따라갔습니다. 그 과정에서 GameplayIntegration이 시전 직후 별도 값을 넣고 있던 것을 발견했습니다.",
        diagram: revisedUml("서버에서 받은 쿨타임을 조회하는 Unity 클래스", `
          GameplayIntegration ..> PlayerProgression : 스킬 상태 조회
          PlayerProgression *-- SkillProgress : 스킬별 상태
          GameplayIntegration ..> SkillCooldownChanged : 표시 값 반환`),
        why: "플레이어가 스킬을 다시 사용할 수 있는지 결정하는 서버와 버튼에 시간을 표시하는 클라이언트가 각자 시계를 시작했습니다. 타격 결과가 늦게 오거나 취소되면 두 값이 어긋났습니다.",
        details: [
          ["시작 기준", "일반 공격 스킬은 첫 유효 타격에서만 시작합니다. 적중 뒤 취소해도 기존 만료 시각을 유지합니다. 버프는 효과가 실제 적용되는 때를 기준으로 합니다."],
          ["표시 경로", "시전 시작 이벤트가 자체적으로 넣던 캐시를 제거했습니다. 서버에서 내려온 남은 시간을 성장 상태와 HUD에 반영합니다."],
          ["재검증", "Firewall의 타격 7회에 서버 피해 이벤트 7회와 쿨타임 시작 1회를 확인했습니다. 클라이언트에서도 첫 적중 전 취소와 서버 상태 수신을 검사했습니다."],
        ],
      },
      {
        title: "다단 공격에서 두 번째 피해부터 숫자가 사라지는 문제",
        explainer: "assets/everwind-revised/explainers/damage.webp",
        media: {
          src: "assets/everwind-revised/multi-hit.mp4",
          poster: "assets/everwind-revised/multi-hit.webp",
          title: "다단 공격 시 타격마다 피해 숫자가 연이어 표시되는 장면",
        },
        problem: "한 번 시전한 스킬이 같은 몬스터를 여러 번 맞히면 첫 피해 숫자만 보였습니다. 실제 피해가 누락됐는지 표시가 누락됐는지 구분해야 했습니다.",
        solutionLabel: "원인과 해결 방법",
        solution: "같은 시전에서 같은 대상을 다시 맞히면 UI가 후속 타격을 중복으로 처리했습니다. 서버 시각과 적중 직후 HP도 비교해 같은 시각에 연달아 들어온 피해를 구분했습니다.",
        keywords: ["중복 제거"],
        aiStory: "AI와 서버에서 나온 피해 이벤트 수와 Unity가 내보낸 피해 숫자 수를 나눠 세었습니다. 서버가 보낸 횟수는 맞았습니다. 시전과 대상만으로 중복을 걸러내면 정상적인 후속 타격까지 사라진다는 점을 확인했습니다.",
        diagram: revisedUml("피해 이벤트의 중복 검사와 UI 구독 관계", `
          WorldLoader ..> GameplayIntegration : 피해 표시 요청
          GameplayIntegration ..> ServerMessage : 중복 판별 값 참조
          GameplayIntegration ..> PlayEvents : 피해 이벤트 발행
          EnemyHpUIManager ..> PlayEvents : 피해 이벤트 구독`),
        why: "시전 ID는 공격 한 번을 가리키지만 그 안에는 여러 타격이 들어갑니다. 시각만 추가해도 같은 서버 갱신 주기에 연달아 들어온 피해를 구분하기 어렵습니다.",
        details: [
          ["비교 기준", "맵 세대, 시전 ID, 대상 ID에 서버 시각과 적중 후 HP를 더해 중복을 판별했습니다. 같은 대상의 HP가 연속으로 줄었다면 각각의 피해를 따로 표시합니다."],
          ["재검증", "Firewall을 기준으로 서버의 일곱 번 피해와 GameplayIntegration의 피해 숫자 일곱 개 방출을 각각 확인했습니다."],
        ],
      },
      {
        title: "자동 접근 후 스킬이 즉시 발동되지 않는 문제",
        explainer: "assets/everwind-revised/explainers/range.webp",
        problem: "사거리 밖에서 범위 스킬을 사용하면 캐릭터가 몬스터 앞까지 자동으로 접근했지만, 접근이 끝나도 스킬이 즉시 발동되지 않았습니다.",
        solutionLabel: "원인과 해결 방법",
        solution: "Unity는 몬스터의 반경을 고려해 멈췄지만 서버는 대상 중심 스킬의 생성 위치를 검사할 때 이 반경을 누락해 시전을 거절했습니다. 서버의 허용 거리 계산에도 대상 반경을 포함했습니다.",
        keywords: ["거리 판정"],
        aiStory: "화면에서는 이미 사거리 안에 들어온 것처럼 보였습니다. AI와 접근이 끝난 좌표를 기준으로 클라이언트와 서버의 거리식을 비교했습니다. 두 판정이 몬스터의 몸집을 서로 다르게 반영하고 있었습니다.",
        diagram: revisedUml("자동 접근과 시전 사거리 검사를 담당하는 클래스", `
          PlayerActionController ..> ApproachTargetAction : 접근 행동 생성
          PlayerActionController ..> AttackAction : 공격 행동 생성
          ApproachTargetAction --|> MoveAction
          ApproachTargetAction --> ServerTransmitter : 대상 반경 참조
          AttackAction --> SkillDefinition : 시전 거리 검사
          AttackRangeValidator ..> MapManager : 서버 사거리 검사`),
        why: "클라이언트가 멈추는 지점과 서버가 시전을 허용하는 지점이 다르면 정상적인 자동 접근도 거절됩니다. 특정 스킬의 사거리만 늘리면 대상 크기에 따라 같은 현상이 다시 생길 수 있습니다.",
        details: [
          ["비교", "클라이언트가 접근을 완료하는 경계와 서버가 범위 생성 위치를 확인하는 경계에서 대상 반경이 계산에 들어가는 방식을 대조했습니다."],
          ["재검증", "수정 후 접근 완료 지점에서는 승인이 나고, 실제 사거리 밖에서는 여전히 요청이 거절되는지 확인했습니다."],
        ],
      },
    ],
    reflectionTitle: "AI와 작업할 때 제가 정한 완료 기준",
    reflection: "혼자 C++ 서버와 Unity 클라이언트, 제작 도구를 함께 바꾸다 보니 한쪽을 고쳐도 다른 쪽에 예전 규칙이 남기 쉬웠습니다. 그래서 저는 먼저 플레이 상황과 기대 결과를 정하고, Codex에 관련 코드와 저장 파일을 추적하는 일, 양쪽 구현을 맞추는 일, 반복 검사를 맡겼습니다. Unity MCP와 CLI로는 에디터에 저장한 결과와 실행 중인 상태를 확인했습니다.\n\n쿨타임을 고쳤다는 첫 결과를 받고 직접 공격을 취소해 보니 버튼에는 여전히 시간이 남았습니다. 그 뒤로는 서버가 확정한 값이 실제 버튼에 어떻게 보이는지, 저장한 프리팹이 실행 번들에서도 바뀌었는지까지 확인했습니다. 같은 기능도 코드 검사, 에디터 실행, 실제 접속에서 확인한 범위를 나눠 기록했습니다.",
  },
  "project-1": {
    type: "Main Project",
    title: "EverWind",
    period: "2025.09.01 - 2026.06.01 / 개인 프로젝트",
    overviewTitle: "콘텐츠 확장성을 고려한 온라인 액션 RPG 시스템 아키텍처",
    overview: "Unity C# 클라이언트와 C++20 IOCP 서버를 연결한 개인 온라인 액션 RPG 프로토타입입니다. TCP 커스텀 패킷, 맵 단위 동기화, 서버 타이머 기반 몬스터 보충과 MariaDB 조회·저장 경로를 구현했습니다. 콘텐츠 종류별 확장 계약과 행동 상태를 분리해 클라이언트·서버·데이터베이스의 흐름을 연결했습니다.",
    motivationTitle: "클라이언트·서버·데이터베이스 지식을 하나의 MMORPG 흐름으로 연결",
    motivation: "학교에서 배운 클라이언트, 서버, 데이터베이스 지식을 바탕으로 각 영역을 하나의 시스템으로 융합하고, MMORPG 전반의 내부 시스템과 데이터 흐름을 직접 실습하기 위해 개발했습니다.",
    reflectionTitle: "분리된 지식을 하나의 플레이 흐름으로 연결한 경험",
    reflection: "평소 즐겨 온 MMORPG의 기초 기능을 직접 구현하며 기능이 동작하기까지 발생하는 문제와 해결 과정을 경험했습니다. 학교에서 분야별로 배운 클라이언트, 서버, 데이터베이스 지식을 하나의 프로젝트로 연결하면서 게임 개발은 여러 기술을 통합해 하나의 플레이 경험으로 만드는 작업이라는 점을 이해했습니다. 실제 RPG의 기능이 어떤 구조로 동작하는지 분석하고 제 방식으로 구현한 과정은 이후 프로젝트에서 문제를 바라보는 기준과 구현 방향을 세우는 데 도움이 되었습니다.",
    info: [
      ["개발 기간", "2025.09.01 - 2026.06.01"],
      ["구성", "개인 프로젝트"],
      ["엔진", "Unity 2022.3.20f1"],
      ["서버", "C++20, WinSock2 IOCP"],
      ["데이터베이스", "MySQL / MariaDB"],
      ["통신", "TCP 커스텀 바이너리 프로토콜"],
    ],
    coreFeatures: [
      {
        title: "데이터 중심 RPG 콘텐츠 확장",
        summary: "아이템·레시피·퀘스트는 정의와 상태를 분리하고, 스킬은 추상 타입과 파생 클래스로 확장합니다.",
        emphasis: ["ScriptableObject", "런타임 상태", "추상 스킬", "종류별 계약", "파생 클래스"],
        why: "온라인 RPG는 스킬·아이템·퀘스트가 계속 늘어나는 장르입니다. 유형별 조건문을 한 곳에 쌓거나 변하지 않는 정의와 수량·쿨다운 같은 실행 상태를 섞으면, 콘텐츠 하나를 추가할 때 기존 로직과 저장 데이터까지 함께 수정해야 합니다.",
        how: "아이템·레시피·퀘스트는 ScriptableObject 정의와 수량·진행도 같은 런타임 상태를 분리했습니다. 스킬은 MonoBehaviour 기반 추상 스킬과 파생 클래스로 공격 방식을 확장하며, 수치와 쿨다운은 코드·초기화에서 설정합니다. 아이템 사용, 스킬 실행, 튜토리얼은 각각 종류별 계약을 사용해 해당 유형의 동작을 확장합니다.",
        video: {
          src: "assets/videos/everwind-content-crafting-equipment.mp4",
          title: "콘텐츠 확장 · 제작과 장비 결과 영상",
        },
      },
      {
        title: "상태 머신 기반 전투 흐름",
        summary: "상태 패턴을 활용하여 행동별 진입·갱신·종료를 상태 클래스로 나누고 타격 시점을 애니메이션과 연결합니다.",
        emphasis: ["진입·갱신·종료", "현재 상태 교체", "애니메이션의 유효 프레임"],
        why: "이동·추적·공격·피격·사망을 하나의 갱신 흐름에서 처리하면 여러 조건이 동시에 참이 되면서 행동이 충돌할 수 있습니다. 특히 공격 가능 여부와 애니메이션 재생 시점이 섞이면 화면의 동작과 실제 판정이 어긋나고, 어떤 조건에서 잘못 전환됐는지 추적하기 어려워집니다.",
        how: "각 행동을 진입·갱신·종료 단계가 있는 상태로 분리했습니다. 상태 관리자는 이전 상태 종료 → 현재 상태 교체 → 새 상태 진입을 담당하며, 전환 조건은 개별 상태와 전투 로직에서 판단합니다. 실제 타격 판정은 애니메이션의 유효 프레임과 연결했습니다.",
        video: {
          src: "assets/videos/02-combat-state-flow.mp4",
          title: "상태 머신 기반 전투 흐름 결과 영상",
        },
      },
      {
        title: "이벤트 기반 퀘스트·튜토리얼",
        summary: "전투·채집·제작 결과를 이벤트로 전달해 진행 시스템이 각 기능에 직접 의존하지 않게 합니다.",
        emphasis: ["공통 이벤트", "구독", "목표 정의", "진행 상태"],
        why: "퀘스트와 튜토리얼이 전투·채집·제작 시스템의 내부 상태를 직접 조회하면 새로운 목표를 추가할 때 생산 시스템까지 수정해야 합니다. 같은 행동을 여러 진행 콘텐츠가 관찰할수록 의존 관계가 복잡해지고, 완료 조건을 재사용하기도 어려워집니다.",
        how: "몬스터 처치, 아이템 획득, 제작 완료처럼 의미 있는 플레이 결과를 공통 이벤트로 발행했습니다. 퀘스트와 튜토리얼은 필요한 사건만 구독해 자신의 조건과 비교하고 진행도를 갱신합니다. 변하지 않는 목표 정의와 플레이어별 진행 상태를 분리해 동일한 조건을 재사용하고 저장·복원 흐름에도 연결했습니다.",
        video: {
          src: "assets/videos/03-quest-tutorial-events.mp4",
          title: "이벤트 기반 퀘스트·튜토리얼 결과 영상",
        },
      },
      {
        title: "Unity 메인 스레드와 지연 데이터 조립",
        summary: "수신 데이터를 임시 보관하고 다수의 Unity 반영을 메인 스레드로 넘겨 씬 로딩 후 월드를 구성합니다.",
        emphasis: ["네트워크 응답", "메인 스레드 작업 큐", "수신 시점과 표현 시점"],
        why: "네트워크 응답은 씬과 게임 오브젝트가 준비되기 전에 도착할 수 있으며, 수신 스레드에서는 Unity API를 안전하게 사용할 수 없습니다. 도착 즉시 캐릭터나 UI를 생성하면 로딩 순서에 따라 참조가 누락되거나 같은 데이터를 두 번 반영하는 문제가 생길 수 있습니다.",
        how: "수신 데이터는 DataCenter에 임시 보관하고, 다수의 오브젝트 생성과 UI 갱신은 메인 스레드 작업 큐로 전달했습니다. SceneLoader의 씬 로딩이 끝나면 당시 도착한 데이터를 WorldLoader에 전달해 플레이어와 월드 객체를 조립합니다.",
        video: {
          src: "assets/videos/04-login-world-assembly.mp4",
          title: "Unity 메인 스레드와 지연 데이터 조립 결과 영상",
        },
      },
      {
        title: "맵 단위 멀티플레이 동기화",
        summary: "사용자를 맵 컨텍스트로 구분하고 필요한 대상에게만 입장·이동·퇴장 상태를 전달합니다.",
        emphasis: ["맵 컨텍스트", "갱신 책임", "클라이언트 권위형", "소유자", "서버 권위화"],
        why: "서로 다른 지역의 상태까지 모든 사용자에게 전송하면 불필요한 트래픽과 객체 관리 비용이 커집니다. 또한 로컬 객체와 원격 객체의 갱신 책임이 구분되지 않으면 하나의 상태를 여러 클라이언트가 동시에 변경해 위치나 행동이 충돌할 수 있습니다.",
        how: "접속 세션을 맵 컨텍스트에 등록하고 같은 맵 사용자에게 입장·이동·퇴장을 전달했습니다. 몬스터의 이동·공격 계산은 소유 클라이언트가 담당하고 나머지는 수신 상태를 보간합니다. 서버는 일부 몬스터 이동·공격·사망 요청의 소유자를 검증해 같은 맵에 상태를 중계합니다.",
        video: {
          src: "assets/videos/05-map-multiplayer-boundary.mp4",
          title: "맵 단위 멀티플레이 동기화 결과 영상",
        },
      },
      {
        title: "IOCP 비동기 세션과 패킷 수명주기",
        summary: "C++ 스마트 포인터로 세션 소유권과 참조를 구분하여 메모리를 자동 관리합니다.",
        emphasis: ["C++ 스마트 포인터", "세션 소유권", "메모리", "자동 관리"],
        why: "비동기 I/O가 완료되기 전에 세션이나 버퍼가 해제되면 완료 통지에서 이미 사라진 메모리에 접근하게 됩니다.",
        how: "세션·비동기 작업의 소유권을 구분하고 IOContext가 세션을 참조하도록 구성했습니다.",
      },
      {
        title: "재접속 가능한 게임 상태 영속화",
        summary: "위치·맵 저장과 정상 로그아웃의 상태 저장 요청, 로그인 조회 경로를 구현했습니다.",
        emphasis: ["복원 경로", "위치·맵 정보", "정상 로그아웃", "저장 요청"],
        why: "온라인 RPG의 맵·위치·스탯·인벤토리·퀘스트는 클라이언트가 종료되어도 다음 접속에서 이어져야 합니다. 서로 연결된 상태를 한 번에 다루지 않으면 일부 데이터만 저장되거나 잘못된 순서로 복원되어 플레이 상태가 불일치할 수 있습니다.",
        how: "로그인에서 캐릭터·인벤토리·퀘스트 상태를 조회하는 복원 경로를 구성했습니다. 맵 전환과 연결 종료는 위치·맵 정보를 저장하며, 정상 로그아웃에서는 클라이언트가 스탯·인벤토리·퀘스트의 저장 요청을 전송합니다.",
        video: {
          src: "assets/videos/07-relogin-persistence.mp4",
          title: "재접속 가능한 게임 상태 영속화 결과 영상",
        },
      },
    ],
    troubleshooting: [
      {
        title: "싱글톤 매니저의 초기화 순서와 씬 수명 분리",
        summary: "인스턴스 등록과 실제 초기화를 나누고, 서비스·인게임 초기화 순서를 우선순위로 관리했습니다.",
        emphasis: ["인스턴스 등록", "우선순위", "초기화 단계", "씬 수명", "중복 인스턴스"],
        problem: "매니저의 생성 순서만으로는 초기화 완료를 보장할 수 없었습니다. 로그인 서비스와 인게임 객체의 씬 수명이 달라, 준비되지 않은 참조를 사용하는 위험이 있었습니다.",
        solution: "인스턴스 등록과 초기화를 분리하고 우선순위로 실행 순서를 정했습니다. 서비스는 먼저, 인게임 매니저는 월드 조립 후 준비하며 중복 인스턴스와 파괴된 참조를 정리했습니다.",
      },
      {
        title: "싱글톤 공통 베이스로 서로 다른 매니저 묶기",
        summary: "타입별 인스턴스 접근은 유지하면서 비제네릭 공통 계약으로 매니저들을 함께 관리했습니다.",
        emphasis: ["제네릭", "공통 베이스", "공통 계약", "타입별 접근", "초기화 정책"],
        problem: "서로 다른 제네릭 싱글톤을 하나의 목록으로 초기화하기 어려웠습니다. 매니저를 개별적으로 나열하면 종류가 늘 때마다 초기화 정책까지 수정해야 했습니다.",
        solution: "비제네릭 공통 베이스에 초기화 계약을 두었습니다. 관리자는 공통 계약으로 등록·초기화하고, 제네릭 베이스는 타입별 접근과 인스턴스 수명을 담당하도록 나눴습니다.",
      },
      {
        title: "맵 전환 후 이전 월드 상태가 남는 문제",
        summary: "맵 이동 시 서버 세션·월드 오브젝트·전투 UI를 하나의 흐름으로 초기화했습니다.",
        emphasis: ["상태 전환 절차", "서버 세션", "캐릭터 컨트롤러", "월드 오브젝트·전투 버퍼·타겟 UI"],
        problem: "맵 이동 후 이전 월드 오브젝트·전투 버퍼·타겟 UI가 남았습니다. 서버 세션의 맵 소속과 캐릭터 컨트롤러의 위치 보정도 새 월드 구성과 충돌했습니다.",
        solution: "맵 이동을 상태 전환 절차로 묶었습니다. 이전 맵 소속과 화면 상태를 정리한 뒤 새 월드를 조립하고, 좌표 적용 중에는 캐릭터 컨트롤러를 잠시 비활성화했습니다.",
      },
      {
        title: "몬스터 리필 시 중복 생성과 지형 이탈",
        summary: "서버 기준 리필과 증분 전송으로 중복 생성과 지형 이탈 스폰을 줄였습니다.",
        emphasis: ["서버", "인스턴스 ID", "새로 추가된 몬스터", "지면을 탐색"],
        problem: "클라이언트별 리젠 판단과 전체 목록 재전송으로 몬스터가 중복 생성됐습니다. 무작위 좌표는 경사진 지형의 높이에 맞지 않게 몬스터 스폰 위치가 설정되었습니다.",
        solution: "서버가 부족한 수량만 보충하고 새로 추가된 몬스터만 전송했습니다. 클라이언트는 인스턴스 ID로 중복을 거르고, 지면을 탐색해 스폰 높이를 보정했습니다.",
      },
      {
        title: "몬스터 제어권과 사망 요청 충돌",
        summary: "일부 몬스터 메시지에 소유자 검증을 적용하고 원격 보간으로 중복 갱신을 줄였습니다.",
        emphasis: ["제어권", "소유자", "보간", "사망 중복 방지", "회전 보정값"],
        problem: "여러 클라이언트가 같은 몬스터를 제어해 위치와 공격 대상이 엇갈렸습니다. 중복 사망 요청과 모델별 정면 축 차이도 상태 불일치를 만들었습니다.",
        solution: "한 소유자에게 제어권을 주고 나머지는 보간으로 표현했습니다. 일부 몬스터 이동·공격·사망 요청에 소유자 검증과 중복 요청 제한을 적용했습니다.",
      },
      {
        title: "Animator 상태 증가와 클립 교체의 분리",
        summary: "공통 상태 전이는 유지하고 Animator Override로 상황별 클립만 교체했습니다.",
        emphasis: ["공통 상태 전이", "Animator Override", "키 클립", "애니메이션 세트", "재생 속도", "개체별"],
        problem: "공격·피격마다 Animator 상태를 늘리면 공통 상태 전이까지 반복됐습니다. 같은 행동에서도 클립과 재생 속도는 달라야 했습니다.",
        solution: "개체별 Animator Override로 키 클립만 교체했습니다. 애니메이션 세트가 상황별 표현을 제공하고, 공통 상태 전이와 공격별 재생 속도는 유지했습니다.",
      },
      {
        title: "맵 전환 후 미니맵 좌표가 어긋나는 문제",
        summary: "맵별 보정 데이터와 이벤트 흐름으로 미니맵을 월드 좌표에 맞췄습니다.",
        emphasis: ["맵 데이터", "변경 이벤트", "보정값 전체", "한 번 더 동기화"],
        problem: "이미지만 교체한 미니맵은 월드 좌표와 맞지 않았습니다. UI가 늦게 준비되면 변경 이벤트를 놓쳐 이전 맵 표시가 남았습니다.",
        solution: "맵 데이터에 이미지와 보정값 전체를 묶고 변경 이벤트로 적용했습니다. UI 시작 시 현재 맵을 한 번 더 동기화해 초기 로딩과 맵 이동을 같은 흐름으로 맞췄습니다.",
      },
    ],
    feature: "",
    challenge: "",
    solution: "",
    tags: [],
    images: [
      { src: "assets/everwind-login.png", alt: "EverWind 로그인 화면", label: "LOGIN SCREEN" },
      { src: "assets/everwind-combat.png", alt: "EverWind 전투 화면", label: "COMBAT" },
      { src: "assets/everwind-equipment.png", alt: "EverWind 장비 화면", label: "EQUIPMENT" },
    ],
  },
  "project-2": {
    type: "Team Project",
    title: "Little Survival Planet",
    period: "2026.04.28 - 2026.06.09 / 2인 협업 프로젝트",
    overviewTitle: "개인 기여와 공동 작업을 구분한 Unity 생존·크래프팅 프로젝트",
    overview: "2인 협업으로 제작한 생존 게임입니다. 아이템 조합·상호작용 판정과 랜덤 자원 스폰을 직접 구현하고, 협업자의 행동 상태와 전방 탐색 구조에는 잠금 규칙과 자기 아이템 제외 조건을 추가했습니다. HUD 수치 표시와 양동이 상태·표현 동기화도 담당했습니다.",
    motivationTitle: "구현과 플레이 테스트 개선을 함께 경험한 협업 프로젝트",
    motivation: "생존·크래프팅 플레이 흐름을 팀과 함께 구현하고 플레이 테스트에서 확인한 상호작용, 중간 입력과 표현 불일치 문제를 개선했습니다. 자원 배치와 행동 흐름의 밸런스 조정은 팀 공동 작업으로 진행했으며, 기획·제작·테스트·수정으로 이어지는 개발 과정을 경험했습니다.",
    reflectionTitle: "협업과 반복 개선을 경험한 제작 과정",
    reflection: "이 프로젝트를 통해 기획, 개발, 사용자 피드백, 밸런싱으로 이어지는 게임 제작 흐름을 경험했습니다. 이전 프로젝트에서 쌓은 전공 지식과 Unity 활용 경험을 바탕으로 필요한 기능을 빠르게 구현하고, 플레이 테스트 결과를 반영해 동작을 구체적으로 조정했습니다. 또한 팀원과 작업 범위를 나누고 GitHub의 commit, push, merge를 사용하면서 공동 코드의 변경 이력을 관리하고 통합하는 과정을 익혔습니다.",
    info: [
      ["개발 기간", "2026.04.28 - 2026.06.09"],
      ["구성", "협업 프로젝트 (소프트웨어 2명)"],
      ["개인 작업", "아이템 조합·상호작용 판정, 랜덤 자원 스폰, HUD, 양동이 표현 동기화"],
      ["공동 작업", "행동 상태 잠금 확장, 대상 탐색 보완, 플레이 테스트·밸런싱"],
      ["엔진", "Unity 2022.3.62f3"],
      ["클라이언트", "C#"],
    ],
    principles: [
      ["아이템·대상 조합 판정", "현재 아이템의 종류와 상호작용 대상을 함께 확인해 가능한 행동을 한 곳에서 일관되게 판정했습니다."],
      ["순서 독립 제작 레시피", "재료를 선택한 순서가 달라도 같은 조합으로 인식하도록 제작 규칙을 구성했습니다."],
      ["제작 결과와 기능 해금 연결", "제작 성공을 낚시 해금, 벌목 효율 개선, 도구 생성처럼 실제 플레이 규칙의 변화로 연결했습니다."],
      ["검증 기반 월드 스폰", "지형 판정, 오브젝트 겹침 검사와 가중치 선택을 거쳐 자원이 플레이 가능한 공간에 생성되도록 했습니다."],
    ],
    coreFeatures: [
      {
        title: "아이템 조합 규칙과 상호작용 판정",
        summary: "현재 아이템과 대상의 역할을 비교해 가능한 행동과 제작 레시피를 판정합니다.",
        whyEmphasis: ["손에 든 아이템", "바라보는 대상", "입력 처리", "새로운 상호작용", "기존 규칙과 충돌"],
        emphasis: ["Comparer", "아이템의 종류", "대상 역할", "CraftManager", "선택 순서와 관계없이", "도구 기능 해금"],
        why: "플레이어가 손에 든 아이템과 바라보는 대상에 따라 낚시, 요리, 불 피우기, 벌목, 로켓 수리와 제작처럼 서로 다른 행동이 실행되어야 합니다. 이 조건이 입력 처리 곳곳에 흩어지면 새로운 상호작용을 추가할 때 기존 규칙과 충돌하기 쉽습니다.",
        how: "Comparer에서 현재 아이템의 종류와 대상 역할을 함께 확인하도록 구성했습니다. CraftManager에는 재료의 선택 순서와 관계없이 같은 조합으로 조회되는 비교 규칙을 적용하고, 제작 결과를 아이템 정리와 도구 기능 해금으로 연결했습니다.",
        video: {
          src: "assets/gep/videos/01-interaction-crafting.mp4",
          title: "아이템·대상 기반 상호작용과 제작 흐름 결과 영상",
        },
      },
      {
        title: "협업 상태 구조의 행동 잠금 확장",
        summary: "협업자가 만든 상태 구조에 일부 시간 행동의 잠금과 중간 입력 제한을 추가했습니다.",
        whyEmphasis: ["벌목·섭취·요리·수리", "상태가 바뀌면", "처리 순서", "대상 참조"],
        emphasis: ["IState", "PlayerStateMachine", "상태 잠금", "이동·줍기 입력", "낚시", "X·C 입력", "보완 과제"],
        why: "벌목·섭취·요리·수리처럼 시간이 필요한 행동 중 상태가 바뀌면 남은 처리와 대상 참조가 다음 행동에 영향을 줄 수 있었습니다.",
        how: "협업자가 구현한 IState와 PlayerStateMachine을 기반으로 일부 시간 행동에 상태 잠금을 추가하고 이동·줍기 입력을 제한했습니다. 낚시는 별도 이동 제한으로 처리되어 있으며 X·C 입력을 포함한 전체 입력 경로의 공통 차단은 보완 과제로 남아 있습니다.",
        video: {
          src: "assets/gep/videos/02-player-state-actions.mp4",
          title: "플레이어 행동 상태 전환 결과 영상",
        },
      },
      {
        title: "검증 기반 랜덤 자원 스폰",
        summary: "지면·겹침·거리 가중치를 통과한 후보에서 자원 위치를 선택합니다.",
        whyEmphasis: ["무작위 좌표", "지형 밖", "공중", "기존 오브젝트와 겹칠", "접근할 수 없는 곳", "플레이 진행"],
        emphasis: ["후보 위치", "지형 접점", "오브젝트 겹침", "로켓과의 거리", "가중치", "생성 횟수", "간격", "재시도", "최소 공급량"],
        why: "단순한 무작위 좌표에 자원을 생성하면 지형 밖이나 공중에 배치되거나 기존 오브젝트와 겹칠 수 있습니다. 생존 루프에 필요한 자원이 접근할 수 없는 곳에 생성되면 플레이 진행 자체가 막힙니다.",
        how: "월드 범위에서 후보 위치를 만든 뒤 지형 접점과 주변 오브젝트 겹침을 확인했습니다. 통과한 후보에는 로켓과의 거리에 따른 가중치를 적용하고, 생성 횟수에 따라 간격을 조절했습니다. 유효 후보가 없을 때의 재시도와 최소 공급량 보장은 보완 과제로 남아 있습니다.",
        video: {
          src: "assets/gep/videos/04-world-spawn-stability.mp4",
          title: "검증 기반 랜덤 자원 스폰 결과 영상",
        },
      },
    ],
    troubleshooting: [
      {
        title: "행동 중복 입력으로 보상 흐름이 깨지는 문제",
        summary: "일부 시간 행동에 상태 잠금을 추가해 중간 전환과 이동·줍기 입력을 제한했습니다.",
        emphasis: ["일부 시간 행동", "상태 잠금", "이동·줍기 입력", "전체 입력 경로"],
        problemEmphasis: ["벌목·섭취·요리·수리", "상태 전환", "입력", "처리 순서"],
        solutionEmphasis: ["상태", "잠금", "이동·줍기 입력"],
        problem: "벌목·섭취·요리·수리 중 상태 전환과 입력이 끼어들어 처리 순서가 흔들릴 수 있었습니다.",
        solution: "해당 상태에 잠금을 추가하고 이동·줍기 입력을 제한했습니다.",
        detailProblem: "협업자가 구현한 상태 구조에서 벌목·섭취·요리·수리처럼 시간이 필요한 행동 중 다른 상태 전환이나 입력이 끼어들 수 있었습니다. FishingState는 잠금 플래그를 사용하지 않았고 X·C 입력에도 공통 잠금 검사가 없어 모든 행동이 같은 규칙으로 보호되는 구조는 아니었습니다.",
        detailSolution: "벌목·섭취·요리·수리 상태에 isStateLocked 기반 전환 제한을 추가하고, 잠금 중 이동·줍기·버리기 입력을 제한했습니다. 낚시는 별도의 이동 입력 제한을 유지했으며 전체 입력 경로를 일괄 차단하는 구조는 후속 개선 범위로 남겼습니다.",
      },
      {
        title: "전방 탐색에서 자기 아이템이 선택되는 문제",
        summary: "협업자의 전방 후보 탐색에 현재 아이템·플레이어 자식 제외 조건을 추가했습니다.",
        emphasis: ["협업자의 전방 후보 탐색", "현재 들고 있는 아이템", "플레이어 자식", "제작 판정 단계"],
        problemEmphasis: ["탐색 범위", "현재 들고 있는 아이템", "상호작용 후보"],
        solutionEmphasis: ["현재 아이템", "플레이어 자식", "감지", "제작 판정"],
        problem: "탐색 범위를 넓힌 뒤 현재 들고 있는 아이템까지 상호작용 후보로 선택됐습니다.",
        solution: "현재 아이템·플레이어 자식 제외 조건을 감지와 제작 판정에 추가했습니다.",
        detailProblem: "단일 Raycast를 전방 45도 후보 탐색으로 바꾼 부분은 협업자의 작업입니다. 이 구조에서 플레이어 자식으로 붙어 있던 현재 아이템까지 후보가 되어 자기 자신을 제작 대상으로 판단하는 문제가 발생했습니다.",
        detailSolution: "기존 전방 후보 탐색은 유지하고 현재 들고 있는 아이템과 Player 자식 Transform을 후보에서 제외했습니다. Comparer의 제작 판정에서도 대상이 현재 아이템인지 다시 확인해 다른 진입 경로에서도 자기 조합이 발생하지 않도록 보완했습니다.",
      },
      {
        title: "재료 순서에 따라 제작 결과가 달라지는 문제",
        summary: "순서 독립 비교 규칙으로 같은 재료 조합이 동일한 레시피가 되게 했습니다.",
        emphasis: ["나무+철광석", "철광석+나무", "순서 독립 비교 규칙", "동일한 해시", "한 번만 등록"],
        problemEmphasis: ["같은 재료", "선택 순서", "레시피 조회", "중복 등록"],
        solutionEmphasis: ["순서 독립 비교", "동일한 해시", "한 번의 등록", "양방향 조합"],
        problem: "같은 재료라도 선택 순서가 바뀌면 레시피 조회가 실패하고 중복 등록이 필요했습니다.",
        solution: "순서 독립 비교와 동일한 해시를 적용해 한 번의 등록으로 양방향 조합을 처리했습니다.",
        detailProblem: "제작 레시피를 두 재료의 순서가 있는 조합으로 저장하자 나무+철광석은 성공하지만 철광석+나무는 실패했습니다. 같은 재료라도 무엇을 먼저 들었는지에 따라 결과가 달라져 플레이어 기대와 맞지 않았고, 반대 순서의 레시피를 매번 중복 등록해야 했습니다.",
        detailSolution: "두 재료의 앞뒤가 바뀌어도 같은 조합으로 판단하는 순서 독립 비교 규칙을 만들었습니다. 비교 결과뿐 아니라 재료 순서와 관계없이 동일한 해시가 생성되도록 맞춰 자료구조의 탐색 규칙도 일관되게 유지했습니다. 각 레시피를 한 번만 등록해도 양방향 조합이 동작하므로 제작 UX와 레시피 확장성을 함께 개선했습니다.",
      },
      {
        title: "랜덤 자원이 지형 밖과 오브젝트 위에 생성되는 문제",
        summary: "지형·겹침·거리 가중치를 검증해 무작위 스폰을 플레이 가능한 범위로 통제했습니다.",
        emphasis: ["무작위 좌표", "지면 검증", "겹침 검사", "거리 기반 가중치", "생성 간격"],
        problemEmphasis: ["무작위 자원", "공중", "지형 밖", "기존 오브젝트 위", "진행", "밸런스"],
        solutionEmphasis: ["지면 검증", "겹침 검사", "거리 가중치", "생성 간격", "유효 위치", "공급 속도"],
        problem: "무작위 자원이 공중·지형 밖·기존 오브젝트 위에 생성되어 진행과 밸런스를 해쳤습니다.",
        solution: "지면 검증·겹침 검사·거리 가중치·생성 간격으로 유효 위치와 공급 속도를 통제했습니다.",
        detailProblem: "철광석과 식물을 무작위 좌표에 바로 생성하자 공중이나 지형 밖에 배치되고, 기존 자원과 겹쳐 줍기 어려운 경우가 생겼습니다. 로켓 근처에 수리 재료가 몰리면 난이도가 지나치게 낮아지고, 반대로 멀리만 생성되면 수집 시간이 길어져 생존 루프의 균형도 흔들렸습니다.",
        detailSolution: "지정된 월드 범위에서 여러 무작위 좌표를 후보로 만든 뒤 아래 방향으로 지면 검증을 수행하고, 주변 자원과의 겹침 검사를 통과한 위치만 남겼습니다. 후보마다 로켓과의 거리에 따른 거리 기반 가중치를 부여해 랜덤성을 유지하면서 난이도를 조절했습니다. 누적 생성량에 따라 생성 간격도 늘려 시간 흐름에 따른 자원 공급 속도를 통제했습니다.",
      },
      {
        title: "양동이 상태와 월드·인벤토리 표시 불일치",
        summary: "Bucket의 상태·월드 표현을 갱신하고 호출부에서 인벤토리 UI 갱신을 요청했습니다.",
        emphasis: ["내부 상태", "월드 머티리얼", "인벤토리 아이콘", "Pond·Tree 호출부"],
        problemEmphasis: ["양동이 내부 상태", "월드 머티리얼", "인벤토리 아이콘"],
        solutionEmphasis: ["Bucket", "상태", "월드 표현", "Pond·Tree", "UI 갱신 이벤트"],
        problem: "양동이 내부 상태와 월드 머티리얼·인벤토리 아이콘이 서로 다른 상태를 표시했습니다.",
        solution: "Bucket에서 상태·월드 표현을 바꾸고 Pond·Tree에서 UI 갱신 이벤트를 발행했습니다.",
        detailProblem: "양동이의 내부 상태는 물이 찬 상태로 바뀌었지만 월드 머티리얼이나 인벤토리 아이콘이 이전 모습을 유지하는 경우가 있었습니다. 실제로는 나무에 물을 줄 수 있는데 화면에는 빈 양동이로 보이거나, 물을 사용한 뒤에도 찬 아이콘이 남아 플레이어가 현재 상태를 잘못 판단할 수 있었습니다.",
        detailSolution: "Bucket.Fill과 Empty에서 내부 상태·스프라이트·월드 머티리얼을 갱신했습니다. 인벤토리 변경 이벤트는 Bucket 내부가 아니라 Pond와 Tree 호출부에서 각각 발행해 InventoryUI가 현재 ItemSprite를 다시 읽도록 연결했습니다.",
      },
    ],
    feature: "",
    challenge: "",
    solution: "",
    tags: [],
    images: [
      { src: "assets/gep/gep-cover.png", alt: "Little Survival Planet 타이틀 화면", label: "TITLE SCREEN", background: "blur" },
      { src: "assets/gep/gep-gameplay.png", alt: "Little Survival Planet 인게임 화면", label: "GAMEPLAY", background: "blur" },
      { src: "assets/gep/gep-tutorial.png", alt: "Little Survival Planet 튜토리얼 화면", label: "TUTORIAL", background: "blur" },
    ],
  },
  "project-3": {
    type: "Sub Project",
    title: "RPG Field Scene",
    period: "2025.03.01 - 2025.12.01 / 개인 프로젝트",
    overviewTitle: "기초 컴퓨터 그래픽스 이론을 실제 렌더링 기능으로 연결한 DirectX11 필드 씬",
    overview: "Rastertek DirectX11 기본 구조를 분석한 뒤 렌더링 파이프라인, Phong 조명, 멀티 텍스처링, 스킨드 메시 애니메이션과 화면 공간 UI를 RPG 필드 장면에 확장·통합한 그래픽스 실습 프로젝트입니다.",
    motivationTitle: "그래픽스 이론과 셰이더 데이터 흐름을 하나의 장면으로 연결",
    motivation: "행렬 변환과 조명 공식을 학습하는 데 그치지 않고, C++에서 구성한 데이터가 HLSL 셰이더와 GPU 렌더링 결과로 이어지는 과정을 직접 확인하기 위해 개발했습니다. 기존 프레임워크의 실행 흐름을 이해하고 필요한 기능을 단계적으로 확장하며 엔진 내부 동작을 익히는 데 집중했습니다.",
    reflectionTitle: "렌더링 원리를 구현하며 익힌 문제 분석 방식",
    reflection: "상용 게임 엔진이 제공하는 렌더링 기능의 내부 구조와 로우레벨 원리를 학습하고, 이를 DirectX11로 직접 구현했습니다. 좌표 변환, 조명, 텍스처와 애니메이션을 연결하는 과정에서 발생한 문제는 수학적 계산과 렌더링 파이프라인의 데이터 흐름을 함께 확인해야 해결할 수 있었습니다. 이 과정을 통해 수학, C++와 그래픽스 지식을 실제 문제 분석에 적용했으며, 이후 상용 엔진이나 자체 엔진을 다룰 때도 내부 아키텍처를 기준으로 기능을 파악하고 익힐 수 있다는 점을 배웠습니다.",
    info: [
      ["개발 기간", "2025.03.01 - 2025.12.01"],
      ["구성", "개인 프로젝트"],
      ["기반", "Rastertek DirectX11 튜토리얼"],
      ["언어 / API", "C++, DirectX11, HLSL"],
      ["외부 라이브러리", "Assimp, DDS Texture Loader"],
      ["구현 범위", "렌더링·조명·텍스처·애니메이션·인터랙션·UI"],
    ],
    coreFeatures: [
      { title: "Phong 조명", summary: "Ambient·Diffuse·Specular를 이용한 필드 명암 표현", before: "조명 적용 전", after: "Phong 조명 적용", comparisonImages: { before: "assets/rpg-field/comparisons/phong-before.png", after: "assets/rpg-field/comparisons/phong-after.png" } },
      { title: "컬러 매핑·노멀 매핑", summary: "컬러 매핑으로 눈 쌓인 지면을 표현하고, 노멀 매핑으로 표면 법선을 조정해 깊이감 표현", before: "눈·노멀 매핑 적용 전", after: "눈 쌓인 지면·표면 깊이감 표현", hoverImageZoom: true, comparisonImages: { before: "assets/rpg-field/comparisons/mapping-before.png", after: "assets/rpg-field/comparisons/mapping-after.png" } },
      { title: "큐브 매핑", summary: "큐브 매핑으로 필드를 둘러싼 스카이맵 구성", singleVideo: "assets/rpg-field/videos/cube-mapping.mp4", mediaLabel: "CUBE MAPPING", mediaCaption: "큐브 매핑 · 스카이맵" },
      { title: "스킨드 메시 애니메이션", summary: "Assimp로 읽은 본 계층·키프레임·가중치 기반 애니메이션", before: "정적 메시", after: "스킨드 메시 애니메이션", comparisonVideos: { before: "assets/rpg-field/videos/animation-before.mp4", after: "assets/rpg-field/videos/animation-after.mp4" } },
      { title: "인터랙션", summary: "레이·AABB로 모닥불을 선택하고, 클릭 유지 시 라이팅 업 인터랙션과 애니메이션 변화 적용", singleVideo: "assets/rpg-field/videos/campfire-interaction.mp4", mediaCaption: "모닥불 클릭 유지 · 라이팅 업·애니메이션 변화" },
    ],
    troubleshooting: [
      {
        title: "월드 행렬 누적으로 공전 궤도와 위치가 틀어지는 문제",
        summary: "이전 프레임의 변환을 계속 곱하지 않고 위치와 회전을 분리해 매 프레임 행렬을 다시 구성했습니다.",
        emphasis: ["World Matrix", "변환 누적", "위치 좌표", "회전·이동", "행렬 재구성"],
        problem: "오브젝트를 공전시키기 위해 기존 World Matrix에 회전과 이동 행렬을 계속 곱하자 변환 누적이 발생했습니다. 프레임이 지날수록 행렬곱의 영향이 겹치면서 오브젝트가 의도한 궤도와 위치를 벗어났고, 배치 정보와 애니메이션용 변환을 하나의 행렬에서 함께 관리한 것이 원인이었습니다.",
        solution: "오브젝트의 고정 위치 좌표를 기존 행렬에서 분리해 보관하고, 갱신 시점마다 필요한 회전·이동을 계산한 뒤 새로운 World Matrix로 덮어쓰도록 변경했습니다. 이전 프레임의 행렬에 다시 곱하지 않고 위치와 동작 변환을 기준값에서 재구성해 누적 오차를 막고 원하는 공전 궤도를 유지했습니다.",
      },
      {
        title: "공통 멀티 텍스처 셰이더의 혼합과 빈 슬롯 처리",
        summary: "텍스처 혼합 기준을 정하고 사용하지 않는 슬롯에도 더미 맵을 바인딩해 셰이더 입력 계약을 유지했습니다.",
        emphasis: ["Color Map", "Bump Map", "Lerp", "텍스처 슬롯", "Dummy Map", "HLSL"],
        problem: "Color Map과 Bump Map을 함께 표현할 때 두 텍셀을 단순히 곱할지 보간할지에 따라 지형 색상이 크게 달라졌습니다. 또한 같은 HLSL 경로를 사용하는 오브젝트 중 일부는 멀티 텍스처를 사용하지 않아 필요한 텍스처 슬롯이 비었고, 오브젝트마다 다른 바인딩 흐름을 만들면 렌더링 분기가 복잡해지는 문제가 있었습니다.",
        solution: "두 표면 정보를 자연스럽게 섞을 수 있도록 Lerp 기반 혼합을 선택하고, 멀티 텍스처를 사용하지 않는 오브젝트에는 Dummy Map을 바인딩했습니다. 모든 오브젝트가 동일한 텍스처 슬롯 계약을 유지한 상태에서 HLSL이 실제 사용 여부만 제어하도록 구성해 렌더링 흐름을 단순화했습니다.",
      },
      {
        title: "FBX 본 데이터로 인해 애니메이션 메시가 뒤틀리는 문제",
        summary: "가져온 본 계층을 로그로 추적해 불필요한 본 정보를 제외하고 최종 본 행렬을 안정화했습니다.",
        emphasis: ["FBX", "Assimp", "본 계층", "가져오기 로그", "불필요한 본 정보", "최종 본 행렬"],
        problem: "FBX 애니메이션은 정상적으로 재생됐지만 인게임에서 캐릭터 메시가 꼬이거나 관절이 비정상적으로 늘어나는 현상이 발생했습니다. 애니메이션 계산식만 확인해서는 원인을 찾기 어려웠고, Assimp가 읽은 FBX 내부 본 계층에 실제 스키닝에 필요하지 않은 보조 정보가 함께 포함되어 최종 본 행렬에 영향을 주고 있었습니다.",
        solution: "가져오기 과정에서 본 이름과 계층 구조를 로그로 출력해 원본 FBX와 비교하고, 스키닝에 사용되지 않는 불필요한 본 정보를 식별했습니다. 해당 정보를 애니메이션 계층 구성에서 제외한 뒤 유효한 부모·자식 관계와 가중치만으로 최종 본 행렬을 계산하도록 수정해 메시 왜곡을 제거했습니다.",
      },
      {
        title: "카메라를 바라보는 빌보드 변환 실패 (미해결)",
        summary: "카메라 정렬 방식과 필요한 구조 변경까지 분석했지만 기존 변환 책임을 분리하지 못해 구현을 완료하지 못했습니다.",
        emphasis: ["Billboard", "카메라 방향", "World Matrix", "행렬곱 순서", "위치·회전·크기 분리", "미해결"],
        problem: "2D 이미지를 3D 공간에 배치한 뒤 항상 카메라를 바라보게 만들려고 했지만, 모델이 이미 고유한 World Matrix에 배치와 회전 상태를 함께 보관하고 있었습니다. 여기에 카메라 방향 회전을 추가하면 행렬곱 순서에 따라 기존 배치가 틀어지거나 행렬이 꼬였고, 카메라 이동과 회전을 모두 따라가는 안정적인 Billboard를 만들지 못했습니다.",
        solutionLabel: "해결 시도와 남은 과제",
        solution: "기존 World Matrix를 계속 수정하는 대신 위치·회전·크기를 별도 값으로 관리하고, 매 프레임 카메라 방향으로 회전 행렬을 만든 뒤 변환 순서에 맞게 새 행렬을 구성하는 방식을 검토했습니다. 화면 고정 배경은 직교 투영 방식으로 우회했지만, 당시에는 기존 모델 구조를 재설계할 시간과 이해가 부족해 3D Billboard 기능은 최종적으로 구현하지 못했습니다. 후속 구현에서는 변환 책임을 분리하고 카메라의 역 View 방향을 기준으로 회전을 재구성하는 것이 남은 과제입니다.",
      },
    ],
    feature: "",
    challenge: "",
    solution: "",
    tags: [],
    images: [
      { src: "assets/rpg-field-scene-01.png", alt: "RPG Field Scene 조작 안내 화면", label: "SCENE GUIDE", background: "blur" },
      { src: "assets/rpg-field-scene-02.png", alt: "RPG Field Scene 모닥불 상호작용 화면", label: "INTERACTION", background: "blur" },
      { src: "assets/rpg-field-scene-03.png", alt: "RPG Field Scene 필드 렌더링 화면", label: "FIELD RENDERING", background: "blur" },
    ],
  },
  "project-4": {
    type: "Other Sub Projects",
    title: "Side Projects",
    period: "",
    tags: [],
    images: [],
    otherProjects: [
      {
        eyebrow: "개인 프로젝트",
        title: "Server Racing",
        genre: "4P 2D Racing Game",
        summary: "서버 기초 이론과 WSAEventSelect 모델을 사용하여 만들었습니다.",
        image: "assets/side-project-server-racing.png",
        alt: "Server Racing 로고",
        screenshots: [
          { src: "assets/side-project-server-racing-01.png", alt: "Server Racing 서버와 클라이언트 실행 화면" },
          { src: "assets/side-project-server-racing-02.png", alt: "Server Racing 트랙 주행 화면" },
        ],
        info: [["개발 기간", "2025.03 - 2025.06"], ["구성", "개인 프로젝트"], ["엔진/언어", "Unity, C#, C++"]],
        features: [
          {
            title: "패킷 교환 & 파싱",
            media: {
              type: "image",
              src: "assets/server-racing-packet-flow.png",
              alt: "Server Racing 패킷 교환과 파싱 구조 다이어그램",
              zoomable: true,
            },
          },
          {
            title: "위치 동기화",
            media: {
              type: "video",
              src: "assets/videos/server-racing-position-sync.mp4",
              alt: "두 플레이어의 위치가 동기화되는 Server Racing 실행 화면",
            },
          },
        ],
        tech: [],
      },
      {
        eyebrow: "팀 프로젝트",
        title: "Lone Lantern",
        genre: "2D Puzzle Adventure",
        summary: "팀 단위 개발의 첫 완성형 게임으로 다른 게임 분야 역할군과의 협업 경험을 쌓았습니다.",
        image: "assets/side-project-lone-lantern.png",
        alt: "Lone Lantern 로고",
        screenshots: [
          { src: "assets/side-project-lone-lantern-01.png", alt: "Lone Lantern 타이틀 화면" },
          { src: "assets/side-project-lone-lantern-02.png", alt: "Lone Lantern 인게임 화면" },
        ],
        info: [["개발 기간", "2024.03 - 2024.12"], ["구성", "프로그래머 2명, 디자이너 3명, 기획자 1명"], ["엔진/언어", "Unity, C#"]],
        features: [
          {
            title: "Inventory & Item",
            media: { type: "video", src: "assets/videos/lone-lantern-inventory-item.mp4" },
          },
          {
            title: "Lantern System",
            media: { type: "video", src: "assets/videos/lone-lantern-lantern-system.mp4" },
          },
          {
            title: "Dialogue",
            media: { type: "video", src: "assets/videos/lone-lantern-dialogue.mp4" },
          },
        ],
        tech: [],
      },
      {
        eyebrow: "팀 프로젝트",
        title: "홍캠몬스터",
        award: "교내 공모전 우수상",
        genre: "2D Mini-game Collection",
        summary: "유니티를 사용하여 만든 첫 게임으로 유니티 툴의 기초를 배울 수 있었습니다.",
        image: "assets/side-project-school-monster.png",
        alt: "홍캠몬스터 로고",
        screenshots: [
          { src: "assets/side-project-school-monster-01.png", alt: "홍캠몬스터 타이틀 화면" },
          { src: "assets/side-project-school-monster-02.png", alt: "홍캠몬스터 뼈 배치 미니게임 화면" },
        ],
        info: [["개발 기간", "2021.03 - 2021.12"], ["구성", "프로그래머 3명, 디자이너 3명"], ["엔진/언어", "Unity, C#"]],
        features: [
          {
            title: "Drag & Drop",
            media: { type: "video", src: "assets/videos/school-monster-drag-drop.mp4" },
          },
        ],
        tech: [],
      },
    ],
  },
};

const everwindDesignDocument = {
  kicker: "EVERWIND / 상세 설계 기록",
  title: "확장되는 RPG를 지탱하는 책임과 데이터의 경계",
  summary: "Unity 클라이언트, C++ IOCP 서버, MariaDB를 연결한 온라인 RPG 프로토타입의 구현과 설계 의도를 정리했습니다. 기능별 설명과 UML로 책임 관계를 보여주며, 필요한 항목은 설명 하단의 ‘한계점과 개선점’에 보완 방향을 정리했습니다.",
  keywords: ["확장성", "상태 패턴", "이벤트 기반", "스레드 경계", "맵 컨텍스트", "비동기 수명주기", "영속화"],
  systemFlow: ["Unity Client", "TCP Binary Protocol", "C++ IOCP Server", "Queries", "MariaDB"],
  coreFeatures: [
    {
      title: "데이터 중심 RPG 콘텐츠 확장",
      intent: "새 콘텐츠를 추가하는 작업이 기존 시스템을 수정하는 작업으로 번지지 않게 하고, 향후 코드 수정 및 컨텐츠 추가를 용이하게 만들어야 한다.",
      keywords: ["정의/상태 분리", "종류별 계약", "다형성", "데이터 에셋"],
      problem: "스킬·아이템·퀘스트의 정의와 플레이 중 상태가 섞이면 유형별 예외가 관리자에 누적되고, 콘텐츠 하나를 추가할 때 실행 로직·UI·저장 구조를 함께 건드리게 됩니다.",
      decisions: [
        ["정의 데이터", "아이템·레시피·퀘스트의 변하지 않는 규칙은 ScriptableObject로 공유했습니다."],
        ["실행 상태", "아이템 수량·장착 여부와 퀘스트 진행도를 정의 데이터와 나눴습니다. 스킬은 MonoBehaviour이며 피해량·쿨다운을 코드와 Init에서 설정합니다."],
        ["종류별 확장", "아이템은 IUsableItem, 스킬은 추상 Skill, 튜토리얼은 ITutorialStep을 사용합니다. 각 종류의 계약을 공유하는 파생 타입끼리 동작을 확장합니다."],
      ],
      result: "아이템 12종·레시피 8종·퀘스트 3종을 정의 자산으로 관리합니다. 새 아이템·레시피·퀘스트는 데이터와 필요한 처리기를, 새 스킬은 파생 코드와 프리팹·애니메이션 연결을 추가합니다.",
      diagram: {
        title: "콘텐츠 정의와 실행 책임 UML",
        groups: [
          { title: "Definition", nodes: ["InventoryItem", "CraftItemRecipe", "Quest"] },
          { title: "Runtime", nodes: ["ItemMediator", "CombatManager", "QuestManager"] },
          { title: "Item Variants", nodes: ["ConsumeItem", "EquipmentItem", "IUsableItem"] },
          { title: "MonoBehaviour Skills", nodes: ["Skill", "AreaSkill", "NormalSkill", "SmashSkill", "Windmill"] },
        ],
        relations: [
          ["ConsumeItem", "inheritance", "InventoryItem", "유형 확장"],
          ["EquipmentItem", "inheritance", "InventoryItem", "유형 확장"],
          ["ConsumeItem", "implementation", "IUsableItem", "아이템 사용 계약"],
          ["EquipmentItem", "implementation", "IUsableItem", "아이템 사용 계약"],
          ["AreaSkill", "inheritance", "Skill"],
          ["NormalSkill", "inheritance", "Skill"],
          ["SmashSkill", "inheritance", "Skill"],
          ["Windmill", "inheritance", "AreaSkill"],
          ["CombatManager", "aggregation", "Skill", "실행 관리"],
          ["QuestManager", "aggregation", "Quest", "목표 정의"],
          ["CraftItemRecipe", "dependency", "InventoryItem", "재료·결과 정의"],
        ],
      },
    },
    {
      title: "상태 머신 기반 전투 흐름",
      intent: "상태 패턴을 활용하여 행동별 갱신과 정리를 상태 클래스에 나누고, 현재 상태 교체 경로를 모은다.",
      keywords: ["진입/갱신/종료", "현재 상태 교체", "분산된 전이 조건", "Animation Event"],
      problem: "이동·추적·공격·피격·사망을 한 갱신 흐름에서 처리하면 여러 조건이 동시에 참이 되고, 애니메이션과 실제 판정 시점도 쉽게 어긋납니다.",
      decisions: [
        ["상태 수명주기", "각 행동을 Enter/Update/Exit 상태 클래스로 나눴습니다. 전환 시 기존 상태의 Exit를 호출하고 현재 상태를 바꾼 뒤 새 상태의 Enter를 호출합니다."],
        ["전환 책임", "PlayerStateContexter는 현재 상태 교체를 담당하며 전이 조건은 개별 상태·CombatManager에서 판단합니다."],
        ["판정 시점", "CombatManager의 전투 판단과 Animation Event의 유효 프레임을 연결했습니다."],
      ],
      result: "타깃 접근·공격·피격·사망의 동작을 별도 상태로 분리했습니다. 새 행동은 상태 클래스와 상태표 등록, 이를 호출하는 전이 조건을 함께 추가해야 합니다.",
      diagram: {
        title: "플레이어 행동 상태 UML",
        groups: [
          { title: "Context", nodes: ["Player", "PlayerStateContexter", "CombatManager", "AnimationContexter"] },
          { title: "State Contract", nodes: ["IState"] },
          { title: "Concrete State", nodes: ["IdleState", "MoveState", "CombatRunState", "AttackState", "DamagedState", "DeadState"] },
        ],
        relations: [
          ["Player", "composition", "PlayerStateContexter", "행동 소유"],
          ["Player", "composition", "CombatManager", "전투 판단"],
          ["PlayerStateContexter", "aggregation", "IState", "현재 상태"],
          ["AttackState", "implementation", "IState", "상태 계약"],
          ["AttackState", "dependency", "CombatManager", "판정 요청"],
          ["PlayerStateContexter", "dependency", "AnimationContexter", "표현 명령"],
        ],
      },
    },
    {
      title: "이벤트 기반 퀘스트·튜토리얼",
      intent: "게임플레이 시스템은 사건만 알리고, 진행 콘텐츠가 그 의미를 해석하게 한다.",
      keywords: ["도메인 이벤트", "생산자/소비자 분리", "진행 상태", "재사용"],
      problem: "퀘스트가 전투·채집·제작 시스템을 직접 조회하면 새 목표를 추가할 때 생산 시스템과 진행 시스템을 함께 수정해야 합니다.",
      decisions: [
        ["사건 발행", "처치·획득·채집·제작·상호작용을 공통 PlayEvents로 발행했습니다."],
        ["조건 해석", "QuestRequirement가 목표 정의를, QuestProgressData가 플레이어별 현재 수치를 담당합니다."],
        ["다중 소비", "QuestManager와 현재 활성화된 튜토리얼 단계가 같은 사건을 각자의 규칙으로 소비합니다."],
      ],
      result: "전투와 제작 코드는 퀘스트 존재를 알지 않고, 기존 사건 범위의 새 콘텐츠는 생산 시스템 수정 없이 정의 데이터로 추가됩니다.",
      tradeoff: "결합도는 낮아졌지만 실행 흐름과 구독 해제를 추적하기 어려워집니다. 타입 안전 이벤트와 구독 수명주기 검증이 필요합니다.",
      diagram: {
        title: "게임 사건 전달 UML",
        groups: [
          { title: "Producer", nodes: ["Enemy", "FieldItem", "CraftUI"] },
          { title: "Event Hub", nodes: ["PlayEvents"] },
          { title: "Consumer", nodes: ["QuestManager", "TutorialGuide", "CraftStep", "QuestUI"] },
          { title: "Progress", nodes: ["Quest", "QuestRequirement", "QuestProgressData"] },
        ],
        relations: [
          ["Enemy", "event", "PlayEvents", "처치"],
          ["FieldItem", "event", "PlayEvents", "획득"],
          ["CraftUI", "event", "PlayEvents", "제작"],
          ["PlayEvents", "event", "QuestManager", "진행 갱신"],
          ["PlayEvents", "event", "CraftStep", "제작 완료 구독"],
          ["CraftStep", "dependency", "TutorialGuide", "단계 전환 요청"],
          ["QuestManager", "aggregation", "QuestProgressData", "플레이어 상태"],
        ],
      },
    },
    {
      title: "Unity 메인 스레드와 지연 데이터 조립",
      intent: "수신 데이터를 임시 보관하고 다수의 Unity 반영을 디스패처로 넘겨 스레드 접근을 줄인다.",
      keywords: ["스레드 경계", "작업 큐", "DataCenter", "초기화 순서"],
      problem: "소켓 응답은 씬과 GameObject가 준비되기 전에 도착할 수 있고, 수신 스레드에서 Unity API를 직접 호출하면 엔진의 스레드 제약을 위반합니다.",
      decisions: [
        ["수신 스레드", "패킷별 처리기가 데이터 보관과 디스패처 작업 등록을 담당합니다. 로그인 ACK는 큐 등록 전 SingletonManager·DataCenter·NetworkClient에 접근해 로그인 데이터를 기록합니다."],
        ["메인 스레드", "다수의 GameObject·Transform·UI·애니메이션 변경은 Dispatcher 작업 큐에서 실행합니다. 로그인 결과 UI와 씬 전환도 큐에 등록합니다."],
        ["조립 시점", "SceneLoader는 LoadSceneAsync 완료 후 당시 DataCenter에 도착한 값으로 WorldLoader를 호출합니다."],
      ],
      result: "네트워크 데이터를 보관하고 씬 로딩 후 월드를 구성하는 경로를 구현했습니다.",
      tradeoff: "로그인 ACK의 싱글톤 접근과 데이터 기록은 큐 등록 전에 실행됩니다. 서버가 ACK 뒤에도 인벤토리를 전송하지만 현재 조립은 씬 완료 시점에 도착한 값만 사용하므로 늦게 도착한 데이터가 누락될 수 있습니다. ACK의 Unity 접근을 큐 안으로 이동하고 전체 데이터 수신 완료 배리어·지연 인벤토리 반영·초기화 실패 재시도를 추가하는 것이 개선 방향입니다.",
      diagram: {
        title: "네트워크 수신과 Unity 반영 UML",
        groups: [
          { title: "Receive Thread", nodes: ["NetworkClient", "PacketMethod"] },
          { title: "Boundary", nodes: ["DataCenter", "UnityMainThreadDispatcher"] },
          { title: "Main Thread", nodes: ["SceneLoader", "WorldLoader", "OtherPlayerManager", "EnemySpawner"] },
        ],
        relations: [
          ["NetworkClient", "dependency", "PacketMethod", "역직렬화"],
          ["PacketMethod", "data", "DataCenter", "로그인 ACK는 큐 밖에서 기록"],
          ["PacketMethod", "event", "UnityMainThreadDispatcher", "다수의 Unity 작업 등록"],
          ["PacketMethod", "dependency", "SceneLoader", "등록한 작업에서 씬 전환"],
          ["SceneLoader", "dependency", "WorldLoader", "씬 완료 후 조립 요청"],
          ["WorldLoader", "dependency", "DataCenter", "현재 도착한 값 사용"],
          ["WorldLoader", "dependency", "OtherPlayerManager", "원격 객체 구성"],
        ],
      },
    },
    {
      title: "맵 단위 멀티플레이 동기화",
      intent: "같은 월드를 공유하는 세션만 연결하고 상태의 결정권자를 명확히 한다.",
      keywords: ["맵 컨텍스트", "원격 객체 수명", "클라이언트 권위", "선택적 Owner 검증"],
      problem: "모든 상태를 모든 사용자에게 전파하면 트래픽과 객체 관리 비용이 커지고, 동일한 몬스터를 여러 클라이언트가 갱신하면 결과가 충돌합니다.",
      decisions: [
        ["전파 범위", "세션을 MapData에 소속시키고 같은 맵 사용자에게만 입장·이동·전투 이벤트를 전달합니다."],
        ["객체 수명", "입장 패킷으로 원격 객체를 생성하고 퇴장·맵 변경에서 객체와 관련 UI를 함께 정리합니다."],
        ["갱신 책임", "프로토타입에서는 몬스터별 한 클라이언트에 갱신 소유권을 부여하고 서버가 상태를 중계합니다."],
        ["검증 범위", "일부 몬스터 이동·공격·사망 요청에는 Owner 검증을 적용합니다."],
      ],
      result: "맵 전환을 기준으로 이전 월드가 정리되고 새 컨텍스트의 플레이어와 몬스터만 다시 구성됩니다.",
      diagram: {
        title: "맵 컨텍스트 동기화 UML",
        groups: [
          { title: "Unity Client", nodes: ["NetworkClient", "OtherPlayerManager", "EnemyNetworkSync"] },
          { title: "IOCP Server", nodes: ["IOCPServer", "SessionManager", "MapDataManager", "MapData"] },
          { title: "World Object", nodes: ["Session", "Enemy"] },
        ],
        relations: [
          ["NetworkClient", "data", "IOCPServer", "TCP"],
          ["IOCPServer", "dependency", "SessionManager", "접속 관리"],
          ["SessionManager", "composition", "MapDataManager", "월드 경계"],
          ["MapDataManager", "aggregation", "MapData", "맵 목록"],
          ["MapData", "aggregation", "Session", "같은 맵"],
          ["MapData", "aggregation", "Enemy", "월드 상태"],
        ],
      },
    },
    {
      title: "IOCP 비동기 세션과 패킷 수명주기",
      intent: "IOCP 비동기 세션 구현을 하면서 로우 포인터로 객체 수명을 관리하기 버거워졌다고 판단하여 RAII, 스마트 포인터를 도입해 메모리 관리를 자동화 해야한다.",
      keywords: ["C++ 스마트 포인터", "RAII", "세션 소유권", "비소유 참조", "메모리 자동 관리"],
      problem: "비동기 요청은 함수 반환 뒤에도 세션을 참조합니다. 연결 종료와 완료 통지가 경쟁하므로 필요한 작업이 끝날 때까지 세션의 수명을 유지해야 합니다.",
      decisions: [
        ["세션 소유", "Session은 enable_shared_from_this를 사용하고 SessionManager가 접속 중인 세션을 shared_ptr로 보관합니다. 패킷 처리와 맵 이동처럼 세션이 필요한 작업은 이 공유 참조를 전달받습니다."],
        ["비동기 작업 수명", "Recv·Send를 등록할 때 생성한 IOContext가 세션의 shared_ptr owner를 보관합니다. 완료 통지에서는 owner를 꺼내 처리하므로 비동기 작업이 끝날 때까지 해당 세션의 수명이 유지됩니다."],
        ["맵 소속 참조", "MapData는 세션을 weak_ptr로만 보관해 맵 소속이 세션의 소유권을 연장하지 않게 했습니다. 브로드캐스트 시 lock으로 유효한 세션만 shared_ptr로 승격하고, 만료된 참조는 목록에서 제거합니다."],
        ["월드 객체 소유", "MapData는 생성된 몬스터를 shared_ptr로 소유하고 외부 조회에는 weak_ptr를 반환해, 조회 측이 월드 객체의 수명을 불필요하게 연장하지 않도록 구분했습니다."],
        ["메모리 자동 관리", "세션을 소유하는 마지막 shared_ptr가 해제되면 Session의 소멸자가 호출됩니다. RAII와 공유 소유권을 통해 세션 메모리의 수동 해제 부담을 줄였습니다."],
      ],
      result: "스마트 포인터로 세션의 소유권과 비소유 참조를 구분하고, 비동기 작업이 끝날 때까지 세션을 유지하며 마지막 공유 소유권 해제 시 메모리가 자동으로 정리되도록 했습니다.",
      tradeoff: "실제 대규모 접속 프로파일링을 하지 못해 병목 지점을 찾지 못하여 최적화 및 코드 개선에 제한점이 있었습니다.",
      diagram: {
        title: "IOCP 세션 수명 UML",
        groups: [
          { title: "Server", nodes: ["IOCPServer", "SessionManager", "PacketMethod"] },
          { title: "Connection", nodes: ["Session", "IOContext"] },
          { title: "World Reference", nodes: ["MapData", "Enemy"] },
        ],
        relations: [
          ["IOCPServer", "aggregation", "SessionManager", "접속 등록"],
          ["SessionManager", "aggregation", "Session", "shared_ptr로 접속 수명 소유"],
          ["Session", "dependency", "IOContext", "공유 세션 참조로 비동기 작업 생성"],
          ["IOContext", "aggregation", "Session", "shared_ptr owner로 완료까지 유지"],
          ["MapData", "dependency", "Session", "weak_ptr를 lock해 유효 세션만 사용"],
          ["MapData", "aggregation", "Enemy", "shared_ptr로 월드 개체 소유"],
          ["PacketMethod", "dependency", "Enemy", "weak_ptr 조회 후 lock"],
          ["IOCPServer", "dependency", "PacketMethod", "요청 라우팅"],
        ],
      },
    },
    {
      title: "재접속 가능한 게임 상태 영속화",
      intent: "런타임 객체의 수명과 무관하게 플레이어의 진행 상태를 다시 조립할 수 있게 한다.",
      keywords: ["위치·맵 저장", "정상 로그아웃 요청", "Prepared Statement", "부분 복원"],
      problem: "맵·위치·스탯·인벤토리·장비·퀘스트 진행도는 서로 연결되어 있어 일부만 저장되거나 잘못된 순서로 복원되면 플레이 상태가 불일치합니다.",
      decisions: [
        ["관계 분리", "계정, 캐릭터, 인벤토리, 퀘스트와 조건별 진행도를 역할별 테이블로 나눴습니다."],
        ["복원 흐름", "로그인에서 기본 상태와 연관 데이터를 조회·전송하고 DataCenter를 거쳐 도착한 값으로 런타임 객체를 구성합니다."],
        ["위치·맵 저장", "맵 변경과 Session::Close는 위치·맵 정보만 UpdateUserPosition으로 저장합니다."],
        ["정상 로그아웃", "NetworkClient가 스탯·인벤토리·퀘스트 저장 패킷을 전송합니다."],
      ],
      result: "저장된 위치·맵과 캐릭터·아이템·퀘스트 데이터를 다시 조회하는 경로를 구현했습니다.",
      tradeoff: "저장 완료 ACK 없이 종료가 이어지므로 비정상 종료의 전체 상태 저장과 원자적 반영은 보장되지 않습니다. 현재 항목을 REPLACE하는 인벤토리는 제거된 행이 DB에 남을 수 있습니다. 저장 완료 확인·삭제 행 정리·다중 테이블 트랜잭션과 전체 수신 완료 후 조립을 보강하고, 종료 유형별 저장·재접속 테스트로 시연 범위를 넘어 일관성을 검증하는 것이 개선 방향입니다.",
      diagram: {
        title: "런타임 상태 영속화 UML",
        direction: "TB",
        groups: [
          { title: "Client", nodes: ["NetworkClient", "DataCenter", "QuestManager", "PlayerStatManager"] },
          { title: "Server", nodes: ["Session", "PacketMethod", "Queries", "DBManager"] },
          { title: "DB Tables", nodes: ["UserAccount", "UserInfo", "Inventory", "UserQuest", "UserQuestProgress"] },
        ],
        relations: [
          ["QuestManager", "dependency", "DataCenter", "퀘스트 진행 복원"],
          ["PlayerStatManager", "dependency", "DataCenter", "스탯 복원"],
          ["NetworkClient", "data", "PacketMethod", "정상 로그아웃 저장 요청"],
          ["Session", "dependency", "Queries", "Close에서 위치·맵만 저장"],
          ["PacketMethod", "dependency", "Queries", "조회·저장"],
          ["Queries", "dependency", "DBManager", "Prepared Statement"],
          ["PacketMethod", "dependency", "Session", "조회 결과로 세션 구성"],
          ...["UserAccount", "UserInfo", "Inventory", "UserQuest", "UserQuestProgress"]
            .map((table) => ["Queries", "data", table, "조회·저장 대상"]),
        ],
      },
    },
  ],
  technicalDocs: [
    {
      id: "client",
      label: "CLIENT",
      title: "Unity 클라이언트 시스템 아키텍처",
      summary: "입력·상태 판정·게임 규칙·표현·네트워크 반영을 분리하고, 콘텐츠 정의와 플레이 상태가 섞이지 않도록 경계를 세웠습니다.",
      keywords: ["상태 패턴", "ScriptableObject", "이벤트", "메인 스레드 큐", "씬 수명주기"],
      responsibilities: [
        ["Core", "SingletonManager가 DataCenter·NetworkClient·SceneLoader·WorldLoader의 초기화 순서를 조정합니다."],
        ["Gameplay", "PlayerStateContexter와 CombatManager가 행동 전환과 전투 판단을 분리합니다."],
        ["Content", "아이템·레시피·퀘스트는 정의와 런타임 상태를 나누며, 스킬은 MonoBehaviour 기반 추상 타입과 파생 코드로 확장합니다."],
        ["Presentation", "AnimationContexter·EffectManager·UIEvents가 판정 결과를 화면 표현으로 변환합니다."],
        ["Network Boundary", "수신 데이터를 보관하고 다수의 Unity 반영을 메인 스레드 큐로 넘깁니다."],
      ],
      flow: ["입력", "상태 판정", "게임 규칙", "도메인 이벤트", "UI·Animation", "NetworkClient"],
      notes: [
        ["변경 범위", "새 행동은 상태 클래스·상태표·전이 조건을, 새 스킬은 파생 코드·프리팹·애니메이션 연결을 추가합니다."],
        ["초기화", "로그인 데이터는 DataCenter에 대기시키고 씬과 매니저가 준비된 뒤 월드를 조립합니다."],
      ],
      tradeoff: "전역 관리자 접근은 호출 측의 의존성과 초기화 순서를 숨길 수 있습니다. 의존성 주입과 명시적 부트스트랩으로 서비스 관계를 드러내고, 네트워크 수신 완료와 씬 준비를 구분해 초기화 조건을 검증하는 것이 개선 방향입니다.",
      features: [
        {
          title: "코어 초기화와 월드 조립",
          summary: "씬보다 오래 살아야 하는 서비스와 인게임에 종속된 객체를 분리하고, 준비 순서를 한 곳에서 통제했습니다.",
          details: [
            ["설계 의도", "서비스 초기화와 씬 이후 월드 조립을 나눴습니다."],
            ["구현 방식", "SingletonManager가 DataCenter·NetworkClient·SceneLoader를 먼저 준비하고 WorldLoader가 맵·로컬 플레이어·원격 객체·몬스터를 조립합니다."],
            ["변경 지점", "새 씬 의존 객체는 WorldLoader 단계에 연결하고, 여러 씬에서 유지되는 상태는 DataCenter 경계 안에 둡니다."],
          ],
          diagram: {
            title: "초기화 순서와 월드 생성",
            zoomable: true,
            groups: [
              { title: "Startup", nodes: ["SingletonManager", "SingletonBasest", "SceneLoader"] },
              { title: "World", nodes: ["WorldLoader", "DataCenter", "Player", "OtherPlayerManager", "EnemySpawner"] },
            ],
            relations: [
              ["SingletonManager", "aggregation", "SingletonBasest", "우선순위별 초기화"],
              ["SceneLoader", "dependency", "SingletonManager", "씬 로드 후 인게임 초기화"],
              ["SceneLoader", "dependency", "DataCenter", "맵·스폰·대기 데이터"],
              ["SceneLoader", "dependency", "WorldLoader", "월드 조립 요청"],
              ["WorldLoader", "dependency", "DataCenter", "맵·몬스터 정의 조회"],
              ["WorldLoader", "aggregation", "Player", "로컬 플레이어 생성"],
              ["WorldLoader", "dependency", "OtherPlayerManager", "원격 플레이어 등록"],
              ["WorldLoader", "dependency", "EnemySpawner", "몬스터 등록"],
            ],
          },
        },
        {
          title: "플레이어 상태와 전투",
          summary: "이동·추적·공격·피격·사망을 상태 단위로 나누고 전투 판정과 애니메이션 표현을 분리했습니다.",
          details: [
            ["설계 의도", "행동별 처리와 정리를 별도 상태 클래스로 분리하고 현재 상태 교체 경로를 모았습니다."],
            ["구현 방식", "PlayerStateContexter가 이전 상태 Exit → 상태 교체 → Enter를 수행하고 CombatManager가 타깃·스킬·쿨다운을 판단합니다. 전이 조건은 각 상태와 전투 로직에서 확인합니다."],
            ["변경 지점", "새 행동은 상태 클래스와 전환 조건에, 새 표현은 AnimationSet과 Override 데이터에 추가합니다."],
          ],
          tradeoff: "전이 조건이 상태와 전투 로직에 분산되어 있어 경쟁하는 조건의 판단을 추적하기 어렵습니다. 전이표·우선순위 규칙·경쟁 전이 검증을 추가하고 상태 변화와 전환 이유를 시각화하는 것이 개선 방향입니다.",
          diagram: {
            title: "상태 전환과 전투·표현의 경계",
            direction: "TB",
            zoomable: true,
            groups: [
              { title: "Player Components", nodes: ["Player", "PlayerStateContexter", "CombatManager", "AnimationContexter"] },
              { title: "State Contract", nodes: ["IState", "IdleState", "AttackState"] },
              { title: "Skill Execution", nodes: ["Skill"] },
            ],
            relations: [
              ["Player", "aggregation", "PlayerStateContexter", "행동 전환"],
              ["Player", "aggregation", "CombatManager", "타깃·쿨다운"],
              ["PlayerStateContexter", "aggregation", "IState", "진입·갱신·종료"],
              ["IdleState", "implementation", "IState"],
              ["AttackState", "implementation", "IState"],
              ["PlayerStateContexter", "dependency", "AnimationContexter", "상태 표현"],
              ["CombatManager", "aggregation", "Skill", "현재 시전 스킬"],
            ],
          },
        },
        {
          title: "스킬·아이템·장비·제작",
          summary: "아이템·레시피는 데이터 정의로, 스킬은 파생 코드로 확장하며 서로 다른 실행 계약을 사용합니다.",
          details: [
            ["설계 의도", "아이템 유형은 공통 사용 계약을 재사용하고 스킬 유형은 추상 스킬을 상속해 각 종류의 실행을 확장합니다."],
            ["구현 방식", "ScriptableObject가 아이템·레시피 정의를 보관하고 IUsableItem이 아이템 사용을 담당합니다. Skill은 MonoBehaviour 기반 실행 타입이며 수치·쿨다운을 코드와 초기화에서 설정합니다."],
            ["변경 지점", "새 아이템은 정의 에셋과 필요 동작을, 새 스킬은 파생 클래스·프리팹·애니메이션 연결을 추가합니다. 장비·제작 UI는 장착과 재료 검증·차감을 담당합니다."],
          ],
          diagram: {
            title: "아이템 사용 계약과 장비·제작 연결",
            direction: "TB",
            zoomable: true,
            groups: [
              { title: "Item Definitions", nodes: ["InventoryItem", "ConsumeItem", "EquipmentItem", "IUsableItem"] },
              { title: "Runtime UI", nodes: ["Inventory", "EquipmentUI", "CraftUI"] },
              { title: "Recipe Definition", nodes: ["CraftItemRecipe"] },
            ],
            relations: [
              ["ConsumeItem", "inheritance", "InventoryItem"],
              ["EquipmentItem", "inheritance", "InventoryItem"],
              ["ConsumeItem", "implementation", "IUsableItem"],
              ["EquipmentItem", "implementation", "IUsableItem"],
              ["Inventory", "dependency", "IUsableItem", "사용 요청"],
              ["EquipmentItem", "dependency", "EquipmentUI", "장착 요청"],
              ["CraftUI", "aggregation", "CraftItemRecipe", "재료·결과 정의"],
              ["CraftUI", "dependency", "Inventory", "수량 검증·차감·결과 지급"],
            ],
          },
        },
        {
          title: "퀘스트·튜토리얼 이벤트",
          summary: "전투·채집·제작 시스템은 사건만 발행하고 퀘스트와 튜토리얼이 각자의 규칙으로 해석합니다.",
          details: [
            ["설계 의도", "진행 콘텐츠가 생산 시스템을 직접 조회하지 않게 해 양쪽의 변경을 분리합니다."],
            ["구현 방식", "PlayEvents가 처치·획득·제작·상호작용을 전달합니다. QuestManager는 목표 진행을 갱신하고, TutorialGuide가 선택한 개별 단계는 해당 사건을 구독해 다음 단계로 전환합니다."],
            ["변경 지점", "기존 사건을 사용하는 목표는 정의 데이터로 추가하고, 새로운 목표 유형만 이벤트 계약과 처리기를 확장합니다."],
          ],
          diagram: {
            title: "플레이 사건과 퀘스트·튜토리얼 소비 구조",
            zoomable: true,
            groups: [
              { title: "Event Producers", nodes: ["FieldItem", "CraftUI"] },
              { title: "Events", nodes: ["PlayEvents"] },
              { title: "Quest", nodes: ["QuestManager", "Quest", "UIEvents"] },
              { title: "Tutorial", nodes: ["TutorialGuide", "ITutorialStep", "CraftStep"] },
            ],
            relations: [
              ["FieldItem", "event", "PlayEvents", "채집 완료"],
              ["CraftUI", "event", "PlayEvents", "제작 완료"],
              ["PlayEvents", "event", "QuestManager", "조건별 진행 갱신"],
              ["QuestManager", "aggregation", "Quest", "목표·보상 정의"],
              ["QuestManager", "event", "UIEvents", "진행 변경 알림"],
              ["TutorialGuide", "aggregation", "ITutorialStep", "현재 단계"],
              ["CraftStep", "implementation", "ITutorialStep"],
              ["PlayEvents", "event", "CraftStep", "제작 완료 구독"],
              ["CraftStep", "dependency", "TutorialGuide", "다음 단계 요청"],
            ],
          },
        },
        {
          title: "네트워크 수신과 Unity 반영",
          summary: "수신 데이터를 보관하고 다수의 오브젝트·UI 갱신을 메인 스레드 작업 큐로 전달합니다.",
          details: [
            ["설계 의도", "Unity API의 스레드 제약을 지키면서 네트워크 도착 시점과 객체 생성 시점을 독립시킵니다."],
            ["구현 방식", "패킷별 처리기가 데이터를 보관하고 다수의 Unity 반영을 Dispatcher 작업으로 등록합니다."],
            ["변경 지점", "새 수신 기능은 순수 데이터 변환과 Unity 반영 작업을 나누어 등록합니다."],
          ],
          diagram: {
            title: "소켓 수신에서 메인 스레드 반영까지",
            zoomable: true,
            groups: [
              { title: "Receive Thread", nodes: ["NetworkClient", "PacketMethod"] },
              { title: "Main Thread Queue", nodes: ["UnityMainThreadDispatcher"] },
              { title: "Shared Data", nodes: ["DataCenter"] },
              { title: "Main Thread Targets", nodes: ["WorldLoader", "OtherPlayerManager", "EnemySpawner"] },
            ],
            relations: [
              ["NetworkClient", "dependency", "PacketMethod", "PacketType별 처리"],
              ["PacketMethod", "dependency", "UnityMainThreadDispatcher", "Action 등록"],
              ["PacketMethod", "data", "DataCenter", "로그인 ACK는 큐 밖에서 기록"],
              ["PacketMethod", "dependency", "WorldLoader", "큐 안에서 월드 갱신"],
              ["PacketMethod", "dependency", "OtherPlayerManager", "큐 안에서 원격 상태 반영"],
              ["PacketMethod", "dependency", "EnemySpawner", "큐 안에서 몬스터 조회"],
            ],
          },
        },
        {
          title: "UI 이벤트와 HUD·미니맵·전투 피드백",
          summary: "게임 상태를 판단하는 역할과 화면에 표현하는 역할을 나누고, UI 이벤트와 플레이어 재바인딩으로 상태 변경을 화면에 반영했습니다.",
          emphasis: ["UI 이벤트", "재바인딩", "구독 수명", "쿨다운", "미니맵", "오브젝트 풀", "맵 전환"],
          details: [
            ["설계 의도", "전투·월드 시스템이 개별 화면의 이미지나 버튼을 직접 수정하는 대신 UI 이벤트로 필요한 값과 표현 요청을 전달하도록 했습니다. 다만 체력 표시는 플레이어의 피해 이벤트를 직접 구독하는 구조를 함께 사용합니다."],
            ["구독 수명", "HUD와 스킬 버튼, 적 체력 UI는 활성화 시 이벤트를 구독하고 비활성화 시 해제합니다. 로컬 플레이어 생성 시 이전 피해 이벤트 연결을 끊고 새 플레이어에 재바인딩하며, 초기 쿨다운 상태도 다시 전달합니다."],
            ["체력·쿨다운", "체력은 현재 값과 최대 값의 비율을 게이지에 반영합니다. 스킬 버튼은 자신의 스킬 인덱스에 해당하는 쿨다운 비율과 사용 가능 여부만 받아 채움 이미지와 버튼 활성 상태를 바꾸고, 클릭 시 실행 판단은 전투 시스템에 요청합니다."],
            ["미니맵", "맵별 이미지·위치·회전·크기 보정값을 적용하고, 시작 시 저장된 맵 정보를 조회해 초기 화면을 맞춥니다. 이후 미니맵 변경 이벤트로 맵 이미지를 교체하고 카메라는 LateUpdate에서 플레이어의 수평 위치를 따라갑니다."],
            ["전투 피드백", "피격·성공·저체력 상태에 따라 초상화를 교체하고, 적 체력바와 피해 숫자는 오브젝트 풀에서 재사용합니다. 피해 숫자는 위로 이동하며 투명해진 뒤 풀로 돌아가고, 적 체력바는 사망 시 비활성화됩니다."],
            ["맵 전환·한계", "맵 전환 정리 함수는 체력바의 이전 타깃을 해제하고 활성 피해 숫자를 풀로 돌려보냅니다."],
          ],
          diagram: {
            title: "UI 이벤트와 HUD 갱신 구조",
            groups: [
              { title: "Game State", nodes: ["Player", "CombatManager"] },
              { title: "Event Contract", nodes: ["UIEvents"] },
              { title: "Presentation", nodes: ["DisplayUIManager", "SkillButton", "EnemyHpUIManager"] },
            ],
            relations: [
              ["Player", "event", "DisplayUIManager", "피해 이벤트"],
              ["CombatManager", "event", "UIEvents", "쿨다운 상태"],
              ["UIEvents", "event", "DisplayUIManager", "플레이어·초상화·미니맵"],
              ["UIEvents", "event", "SkillButton", "쿨다운 변경"],
              ["UIEvents", "event", "EnemyHpUIManager", "적 목록·피해 숫자"],
              ["SkillButton", "dependency", "CombatManager", "스킬 실행 요청"],
            ],
          },
        },
        {
          title: "팝업·인벤토리·장비·제작 UI",
          summary: "팝업의 열기·닫기와 화면별 동작을 구분하고, 공통 슬롯의 툴팁·클릭 처리를 재사용해 아이템 UI를 확장했습니다.",
          emphasis: ["팝업 상태", "공통 슬롯", "툴팁", "레시피", "재검증", "UI와 상태 모델"],
          details: [
            ["팝업 관리", "팝업 관리자가 인벤토리·제작·장비·퀘스트·사망 UI를 초기화하고 현재 열린 창을 관리합니다. 인벤토리·제작 창은 팝업 상태를 확인해 중복 열기를 막고, 닫을 때 툴팁과 캐릭터 프리뷰 카메라도 정리합니다."],
            ["공통 슬롯", "기본 슬롯은 아이템 참조와 포인터 진입·이탈에 따른 툴팁을 담당합니다. 버튼 슬롯이 공통 클릭 연결을 추가하고, 인벤토리·장비·제작·퀘스트 슬롯이 각자의 클릭 동작을 구현합니다. 재료 슬롯은 툴팁만 필요한 기본 슬롯을 사용합니다."],
            ["인벤토리·장비", "중첩 가능한 아이템은 기존 슬롯의 수량을 올리고, 사용할 때 공통 사용 계약을 통해 실행한 뒤 수량과 목록을 갱신합니다. 장비 슬롯은 장비 유형에 맞춰 아이콘과 공격·방어 스탯을 반영하고, 해제한 아이템은 인벤토리로 되돌립니다."],
            ["제작 흐름", "레시피로 제작 목록을 만들고, 선택한 결과 아이템과 재료·필요 수량을 표시합니다. 보유 수량으로 제작 버튼을 활성화하며 클릭 시 재검증한 뒤 재료를 차감하고 결과 아이템을 추가합니다. 완료 후 성공 초상화와 제작 완료 이벤트를 전달합니다."],
            ["목록 배치", "인벤토리와 제작 목록은 슬롯 수, 열 수, 셀 크기와 간격으로 콘텐츠 높이를 계산합니다. 포인터가 목록 영역 안에 있을 때만 휠 입력을 세로 스크롤에 반영해 아이템 수가 늘어나도 목록을 탐색할 수 있게 했습니다."],
          ],
          diagram: {
            title: "슬롯 UI의 공통 계약과 확장 구조",
            direction: "TB",
            groups: [
              { title: "Shared UI", nodes: ["Slot", "ButtonSlot"] },
              { title: "Item Views", nodes: ["InventorySlot", "EquipmentSlot", "CraftSlot", "IngredientSlot"] },
              { title: "Quest View", nodes: ["QuestContentUI"] },
            ],
            relations: [
              ["ButtonSlot", "inheritance", "Slot", "클릭 처리 추가"],
              ["InventorySlot", "inheritance", "ButtonSlot", "아이템 사용"],
              ["EquipmentSlot", "inheritance", "ButtonSlot", "장비 해제"],
              ["CraftSlot", "inheritance", "ButtonSlot", "레시피 선택"],
              ["IngredientSlot", "inheritance", "Slot", "재료·툴팁"],
              ["QuestContentUI", "inheritance", "ButtonSlot", "보상 요청"],
            ],
          },
        },
        {
          title: "퀘스트 목록·팝업 입력·사망 UI",
          summary: "퀘스트 진행 상태를 읽기 쉬운 목록으로 보여주고, UI 조작과 카메라 조작이 같은 입력을 중복 소비하지 않도록 구분했습니다.",
          emphasis: ["진행 상태", "보상 요청", "스크롤 영역", "카메라 줌", "Escape", "부활 요청", "전체 재생성"],
          details: [
            ["퀘스트 표시", "진행 변경 이벤트와 창을 다시 여는 시점에 활성 퀘스트 목록을 갱신하고, 보상을 받은 항목은 제외합니다. 각 항목은 이름·설명·조건별 현재/목표 수량·보상·진행 상태를 표시하며 조건 충족 여부는 색상으로 구분합니다."],
            ["보상 요청", "항목 클릭은 완료 상태이며 아직 보상을 받지 않은 경우에만 퀘스트 관리자에 보상을 요청합니다. 화면이 완료 조건을 새로 판단하지 않고 이미 계산된 진행 상태를 읽어 표시와 요청 가능 여부에 사용합니다."],
            ["스크롤·카메라", "포인터가 퀘스트 스크롤 영역 안에 있는지 공유하고, 그 영역에서는 휠을 목록 스크롤에 사용합니다. 카메라 쪽은 이 상태를 확인해 카메라 줌을 건너뛰므로 퀘스트를 읽는 동안 화면 확대·축소가 함께 일어나는 것을 막습니다."],
            ["Escape 처리", "Escape 입력을 현재 열린 팝업을 닫는 요청으로 연결했습니다. 팝업 관리자가 화면과 공유 팝업 상태를 함께 갱신합니다."],
            ["사망·부활", "사망 화면은 페이드 인과 15초 카운트다운을 표시하고 대기 중에는 부활 버튼을 비활성화합니다. 시간이 지난 뒤 버튼을 활성화하며 클릭 시 창을 닫고 부활 요청 이벤트를 발행합니다."],
          ],
          tradeoff: "퀘스트 목록은 진행 변경 때 전체 재생성하므로, 규모가 커지면 ID별 항목 재사용과 변경된 텍스트만 갱신하도록 개선할 수 있습니다. Escape는 팝업 닫기에 연결되어 있고 게임 종료 경로는 연결되지 않았습니다. 종료 확인 흐름과 UI 조작 중 이동·전투 입력 정책을 별도로 정리하는 것이 개선 방향입니다.",
          diagram: {
            title: "퀘스트 표시와 UI 입력 경계",
            groups: [
              { title: "UI State", nodes: ["QuestUI", "PopUpUIManager"] },
              { title: "Shared Contract", nodes: ["UIEvents"] },
              { title: "Input Consumers", nodes: ["CameraMoving", "InputManager"] },
            ],
            relations: [
              ["UIEvents", "event", "QuestUI", "진행 변경"],
              ["QuestUI", "data", "UIEvents", "포인터·스크롤 영역"],
              ["PopUpUIManager", "data", "UIEvents", "팝업 열림 상태"],
              ["CameraMoving", "dependency", "UIEvents", "줌 입력 구분"],
              ["InputManager", "dependency", "UIEvents", "팝업 상태 조회"],
              ["PopUpUIManager", "dependency", "InputManager", "UI 닫기 입력 조회"],
            ],
          },
        },
      ],
      diagram: {
        title: "클라이언트 전체 구조 UML",
        direction: "LR",
        zoomable: true,
        routing: "elk",
        groups: [
          { title: "Lifecycle", nodes: ["SingletonBasest", "SingletonBase", "SingletonManager", "SceneLoader", "WorldLoader"] },
          { title: "Network", nodes: ["NetworkClient", "PacketMethod", "DataCenter", "UnityMainThreadDispatcher", "OtherPlayerManager", "OtherPlayer", "OtherPlayerNetworkSync"] },
          { title: "Player Input", nodes: ["Player", "PlayerStatManager", "InputManager", "CameraMoving", "IDamageable"] },
          { title: "Player States", nodes: ["PlayerStateContexter", "IState", "IdleState", "MoveState", "CombatRunState", "CombatIdleState", "InteractState", "AttackState", "DamagedState", "DeadState"] },
          { title: "Animation Effects", nodes: ["AnimationContexter", "AnimationSet", "OneShotEnd", "EffectManager"] },
          { title: "Combat Skills", nodes: ["CombatManager", "Skill", "AreaSkill", "NormalSkill", "SmashSkill", "Windmill", "AreaTargetDetector"] },
          { title: "Enemy World", nodes: ["EnemySpawner", "Enemy", "EnemyNetworkSync", "Spider", "Skeleton"] },
          { title: "Item Definitions", nodes: ["ItemMediator", "InventoryItem", "IUsableItem", "ConsumeItem", "EquipmentItem", "HPPotion", "PlaceItem", "CraftItemRecipe"] },
          { title: "Gathering", nodes: ["FieldItem", "IObtainable", "Branch", "Rock", "Grass"] },
          { title: "Quest Events", nodes: ["QuestManager", "Quest", "PlayEvents", "UIEvents"] },
          { title: "Tutorial", nodes: ["TutorialGuide", "ITutorialStep", "CameraStep", "MoveStep", "CombatStep", "InteractStep", "CraftStep", "EquipStep"] },
          { title: "UI Panels", nodes: ["PopUpUIManager", "Inventory", "EquipmentUI", "CraftUI", "QuestUI", "DeadUI", "ItemTooltip", "LoginUI", "TextRenderManager", "MapData"] },
          { title: "HUD", nodes: ["DisplayUIManager", "SkillButtonManager", "SkillButton", "EnemyHpUIManager", "EnemyHpUI"] },
          { title: "UI Slots", nodes: ["Slot", "ButtonSlot", "InventorySlot", "EquipmentSlot", "CraftSlot", "IngredientSlot", "QuestContentUI"] },
        ],
        relations: [
          ["SingletonBase", "inheritance", "SingletonBasest"],
          ...["SingletonManager", "SceneLoader", "WorldLoader", "DataCenter", "NetworkClient", "OtherPlayerManager", "InputManager", "EffectManager", "EnemySpawner", "ItemMediator", "QuestManager", "PopUpUIManager", "TextRenderManager"]
            .map((node) => [node, "inheritance", "SingletonBase"]),
          ["SingletonManager", "aggregation", "SingletonBasest", "등록·초기화 순서"],
          ["SceneLoader", "dependency", "DataCenter", "맵 정보"],
          ["WorldLoader", "aggregation", "Player", "생성·초기화"],
          ["WorldLoader", "dependency", "DataCenter", "지연 데이터 조립"],
          ["WorldLoader", "dependency", "OtherPlayerManager", "원격 플레이어 생성"],
          ["WorldLoader", "dependency", "EnemySpawner", "몬스터 등록"],
          ["WorldLoader", "dependency", "CameraMoving", "카메라 타깃"],
          ["NetworkClient", "dependency", "PacketMethod", "패킷 분리·처리"],
          ["PacketMethod", "data", "DataCenter", "수신 상태 보관"],
          ["PacketMethod", "dependency", "UnityMainThreadDispatcher", "메인 스레드 작업"],
          ["PacketMethod", "dependency", "WorldLoader", "입장·맵 전환"],
          ["PacketMethod", "dependency", "OtherPlayerManager", "원격 상태 반영"],
          ["PacketMethod", "dependency", "EnemySpawner", "몬스터 상태 반영"],
          ["OtherPlayerManager", "aggregation", "OtherPlayer"],
          ["OtherPlayer", "composition", "OtherPlayerNetworkSync"],
          ["OtherPlayerNetworkSync", "dependency", "AnimationContexter"],
          ["OtherPlayerNetworkSync", "dependency", "EffectManager"],
          ["Player", "composition", "PlayerStateContexter", "행동"],
          ["Player", "composition", "CombatManager", "전투"],
          ["Player", "composition", "PlayerStatManager", "스탯"],
          ["Player", "dependency", "InputManager"],
          ["Player", "dependency", "NetworkClient", "이동·행동 송신"],
          ["Player", "implementation", "IDamageable"],
          ["PlayerStatManager", "data", "DataCenter"],
          ["PlayerStateContexter", "aggregation", "IState", "상태 전환"],
          ...["IdleState", "MoveState", "CombatRunState", "CombatIdleState", "InteractState", "AttackState", "DamagedState", "DeadState"]
            .map((node) => [node, "implementation", "IState"]),
          ["PlayerStateContexter", "dependency", "AnimationContexter"],
          ["AnimationContexter", "aggregation", "AnimationSet", "표현 데이터"],
          ["CombatManager", "aggregation", "Skill", "스킬 실행"],
          ...["NormalSkill", "SmashSkill", "AreaSkill"].map((node) => [node, "inheritance", "Skill"]),
          ["Windmill", "inheritance", "AreaSkill"],
          ["Windmill", "dependency", "AreaTargetDetector"],
          ["Skill", "dependency", "IDamageable", "피해 적용"],
          ["Windmill", "dependency", "EffectManager"],
          ["EnemySpawner", "aggregation", "Enemy"],
          ["Enemy", "implementation", "IDamageable"],
          ...["Spider", "Skeleton"].map((node) => [node, "inheritance", "Enemy"]),
          ["EnemyNetworkSync", "dependency", "NetworkClient", "제어권·동기화"],
          ["EnemyNetworkSync", "dependency", "OtherPlayerManager"],
          ["ItemMediator", "aggregation", "InventoryItem", "정의 조회"],
          ["ItemMediator", "dependency", "Inventory", "아이템 획득"],
          ...["ConsumeItem", "EquipmentItem"].map((node) => [node, "inheritance", "InventoryItem"]),
          ...["ConsumeItem", "EquipmentItem"].map((node) => [node, "implementation", "IUsableItem"]),
          ...["HPPotion", "PlaceItem"].map((node) => [node, "inheritance", "ConsumeItem"]),
          ["EquipmentItem", "dependency", "EquipmentUI", "장착 요청"],
          ["FieldItem", "implementation", "IObtainable"],
          ...["Branch", "Rock", "Grass"].map((node) => [node, "inheritance", "FieldItem"]),
          ["Branch", "dependency", "ItemMediator"],
          ["PlayEvents", "event", "QuestManager", "처치·채집·제작"],
          ...["CameraStep", "MoveStep", "CombatStep", "InteractStep", "CraftStep", "EquipStep"]
            .map((node) => ["PlayEvents", "event", node, "단계별 진행"]),
          ["QuestManager", "aggregation", "Quest", "조건·보상 정의"],
          ["QuestManager", "dependency", "ItemMediator", "보상 지급"],
          ["QuestManager", "event", "UIEvents", "진행 변경"],
          ["TutorialGuide", "aggregation", "ITutorialStep"],
          ...["CameraStep", "MoveStep", "CombatStep", "InteractStep", "CraftStep", "EquipStep"]
            .map((node) => [node, "implementation", "ITutorialStep"]),
          ["TutorialGuide", "dependency", "TextRenderManager", "안내 문구"],
          ["TutorialGuide", "dependency", "InputManager", "단계별 입력 제한"],
          ...["Inventory", "EquipmentUI", "CraftUI", "QuestUI", "DeadUI", "ItemTooltip"]
            .map((node) => ["PopUpUIManager", "aggregation", node]),
          ["PopUpUIManager", "data", "UIEvents", "팝업 상태"],
          ["PopUpUIManager", "dependency", "CameraMoving", "프리뷰 카메라"],
          ["Inventory", "aggregation", "InventorySlot"],
          ["Inventory", "dependency", "IUsableItem", "아이템 사용"],
          ["EquipmentUI", "aggregation", "EquipmentSlot"],
          ["EquipmentUI", "dependency", "PlayerStatManager", "장비 스탯"],
          ["CraftUI", "aggregation", "CraftItemRecipe"],
          ["CraftUI", "aggregation", "CraftSlot"],
          ["CraftUI", "aggregation", "IngredientSlot"],
          ["CraftUI", "dependency", "Inventory", "재료 검증·차감"],
          ["QuestUI", "aggregation", "QuestContentUI"],
          ["QuestContentUI", "dependency", "QuestManager", "보상 요청"],
          ["ButtonSlot", "inheritance", "Slot"],
          ...["InventorySlot", "EquipmentSlot", "CraftSlot", "QuestContentUI"]
            .map((node) => [node, "inheritance", "ButtonSlot"]),
          ["IngredientSlot", "inheritance", "Slot"],
          ["Slot", "dependency", "ItemTooltip", "공통 툴팁"],
          ["LoginUI", "dependency", "NetworkClient", "로그인·가입"],
          ...["DisplayUIManager", "SkillButton", "EnemyHpUIManager", "QuestUI", "PopUpUIManager"]
            .map((node) => ["UIEvents", "event", node]),
          ["Player", "event", "DisplayUIManager", "체력 변경"],
          ["CombatManager", "event", "UIEvents", "쿨다운"],
          ["DisplayUIManager", "aggregation", "SkillButtonManager"],
          ["SkillButtonManager", "aggregation", "SkillButton"],
          ["SkillButton", "dependency", "CombatManager", "실행 요청"],
          ["EnemyHpUIManager", "aggregation", "EnemyHpUI", "체력바 재사용"],
          ["EnemyHpUI", "dependency", "Enemy"],
          ["DataCenter", "aggregation", "MapData", "미니맵 보정 데이터"],
          ["CameraMoving", "dependency", "UIEvents", "스크롤·줌 구분"],
          ["InputManager", "dependency", "UIEvents", "팝업 닫기 구분"],
        ],
      },
    },
    {
      id: "server",
      label: "SERVER",
      title: "C++ IOCP 서버와 게임 월드",
      summary: "세션·패킷·맵·몬스터·타이머를 분리하고 누적 수신 버퍼와 직렬 송신 큐를 구현한 IOCP 서버 프로토타입입니다.",
      keywords: ["IOCP", "Session", "MapData", "Packet Framing", "Send Queue", "Timer"],
      responsibilities: [
        ["I/O", "IOCPServer가 Accept·Recv·Send 완료를 워커 스레드에서 처리합니다."],
        ["Session", "SessionManager가 연결의 등록·제거와 비동기 작업 수명을 관리합니다."],
        ["Protocol", "누적 버퍼와 헤더 길이 검증으로 분할·병합되는 TCP 스트림을 패킷으로 복원합니다."],
        ["World", "MapDataManager가 맵별 세션과 몬스터를 보유하고 같은 맵에만 이벤트를 전파합니다."],
        ["Schedule", "TimerManager가 몬스터 리필과 지연 작업을 I/O 흐름과 분리합니다."],
      ],
      flow: ["WSARecv 등록", "완료 바이트 누적", "헤더·길이 검증", "패킷 라우팅", "월드 상태 갱신", "맵 단위 전파"],
      notes: [
        ["동시성", "변경 경로에 mutex를 적용하고 작업 대기에 condition_variable을 사용했습니다."],
        ["소유권", "shared ownership으로 세션과 IOContext를 연결하고 weak ownership으로 맵 소속을 보관합니다."],
      ],
      tradeoff: "부분 송신 재전송과 시작·종료 순서, 맵 목록의 잠금 밖 읽기는 보강이 필요합니다. 전송 바이트 수 기준 재송신, 스레드 시작 전 의존성 설정, 리슨 소켓 종료 후 accept join, 읽기 스냅샷을 적용하고 부하·통합 테스트로 경합 경로를 검증하는 것이 개선 방향입니다.",
      features: [
        {
          title: "IOCP 완료 통지와 세션 수명",
          summary: "세션과 OVERLAPPED 컨텍스트를 공유 참조로 연결해 비동기 작업의 수명을 관리하는 경로를 구현했습니다.",
          details: [
            ["설계 의도", "완료 통지에서 사용할 세션과 버퍼의 소유권을 명시했습니다."],
            ["구현 방식", "SessionManager가 세션을 공유 소유하고 IOContext가 작업과 세션 수명을 묶으며 완료 루틴이 연결 상태를 재확인합니다."],
            ["동시성", "단일 종료 상태에는 atomic, 변경 경로에는 mutex를 사용합니다."],
          ],
          tradeoff: "로직 의존성 설정 전 스레드가 시작되며 리슨 소켓을 닫기 전에 accept 스레드를 기다리는 순서가 남아 있습니다. 의존성 설정·스레드 시작·소켓 종료·join 순서를 정리하고 종료 경합 테스트로 세션과 버퍼의 수명을 검증해야 합니다.",
          diagram: {
            title: "완료 통지와 세션 공유 수명",
            zoomable: true,
            groups: [
              { title: "Server", nodes: ["IOCPServer", "SessionManager"] },
              { title: "Async Lifetime", nodes: ["Session", "IOContext"] },
            ],
            relations: [
              ["IOCPServer", "dependency", "SessionManager", "접속 등록·제거"],
              ["SessionManager", "aggregation", "Session", "shared_ptr 보관"],
              ["Session", "dependency", "IOContext", "Recv·Send 작업 생성"],
              ["IOContext", "aggregation", "Session", "owner가 수명 유지"],
              ["IOCPServer", "dependency", "IOContext", "완료 통지에서 owner 조회"],
              ["IOCPServer", "dependency", "Session", "송수신 완료 처리"],
            ],
          },
        },
        {
          title: "TCP 패킷 프레이밍과 송신 큐",
          summary: "바이트 스트림에서 완전한 메시지만 분리하고 세션별 송신 순서와 버퍼 수명을 함께 관리합니다.",
          details: [
            ["설계 의도", "한 번의 recv와 한 패킷이 일치한다는 잘못된 가정을 제거합니다."],
            ["구현 방식", "누적 버퍼의 헤더·길이를 검증해 완성 패킷만 라우팅하고 잔여 바이트를 다음 수신으로 넘깁니다."],
            ["송신 규칙", "세션별 큐에서 한 번에 하나의 비동기 송신만 진행하고 완료 후 다음 버퍼를 이어 보냅니다."],
          ],
          tradeoff: "OnSendCompleted는 bytesTransferred를 반영하지 않아 부분 송신의 잔여 바이트가 누락될 수 있습니다. 전송량만큼 버퍼 오프셋을 이동해 남은 데이터를 재송신하고, 분할 송신·큐 순서·연결 종료를 함께 테스트하는 것이 개선 방향입니다.",
          diagram: {
            title: "TCP 누적 수신과 큐 기반 송신",
            zoomable: true,
            groups: [
              { title: "Connection", nodes: ["Session", "IOContext", "PacketHeader"] },
              { title: "Dispatch", nodes: ["IOCPServer", "PacketMethod"] },
            ],
            relations: [
              ["Session", "dependency", "PacketHeader", "누적 vector에서 길이 검증"],
              ["Session", "dependency", "IOCPServer", "완전한 패킷 전달"],
              ["IOCPServer", "dependency", "PacketMethod", "요청 라우팅"],
              ["Session", "dependency", "IOContext", "송신 queue에서 한 건 생성"],
              ["IOCPServer", "dependency", "Session", "완료 후 다음 송신"],
            ],
          },
        },
        {
          title: "맵 단위 세션과 멀티플레이 전파",
          summary: "접속 전체가 아니라 같은 MapData에 속한 플레이어에게만 입장·이동·전투 상태를 전파합니다.",
          details: [
            ["설계 의도", "월드 경계를 명확히 해 불필요한 브로드캐스트와 원격 객체 관리를 줄입니다."],
            ["구현 방식", "MapDataManager가 맵별 Session과 Enemy를 보유하고 PacketMethod가 세션의 현재 맵을 기준으로 대상을 선택합니다."],
          ],
          tradeoff: "읽기 API가 맵 목록의 const reference를 반환하므로 워커·타이머의 변경과 순회가 경쟁할 수 있습니다. 읽기 스냅샷이나 동일 잠금 범위가 필요합니다. 피해량과 일부 UserDBID는 클라이언트 값에 의존하므로 세션 기준 검증과 서버 권위 판정을 보강하고, 규모가 커지면 공간 분할·AOI로 전파 범위를 세분화하는 것이 개선 방향입니다.",
          diagram: {
            title: "맵 소속과 브로드캐스트 범위",
            zoomable: true,
            groups: [
              { title: "Routing", nodes: ["PacketMethod", "SessionManager"] },
              { title: "Map Scope", nodes: ["MapDataManager", "MapData", "Session"] },
            ],
            relations: [
              ["SessionManager", "composition", "MapDataManager", "unique_ptr"],
              ["MapDataManager", "aggregation", "MapData", "MapId별 등록"],
              ["MapData", "aggregation", "Session", "weak_ptr로 맵 소속 보관"],
              ["PacketMethod", "dependency", "Session", "현재 MapId 확인"],
              ["PacketMethod", "dependency", "MapDataManager", "맵 이동·전파 요청"],
              ["MapData", "dependency", "Session", "같은 맵에 송신"],
            ],
          },
        },
        {
          title: "몬스터 월드와 타이머",
          summary: "몬스터 상태와 주기 작업을 네트워크 I/O 흐름에서 분리해 게임 월드의 시간 기반 작업을 관리합니다.",
          details: [
            ["설계 의도", "주기 이벤트가 워커 스레드를 점유하거나 I/O 완료 처리와 뒤섞이지 않게 합니다."],
            ["구현 방식", "TimerManager가 우선순위 큐와 condition_variable로 단발·반복 작업을 실행하고 맵별 최대 수를 기준으로 몬스터를 보충합니다."],
          ],
          diagram: {
            title: "반복 타이머와 맵별 몬스터 보충",
            caption: "Mermaid UML · ServerMain은 main 함수, RefillCallback은 main에서 등록한 lambda 표기",
            zoomable: true,
            groups: [
              { title: "Bootstrap", nodes: ["ServerMain", "RefillCallback", "SessionManager"] },
              { title: "Schedule", nodes: ["TimerManager", "Timer"] },
              { title: "World", nodes: ["MapDataManager", "MapData", "Enemy", "PacketMethod"] },
            ],
            relations: [
              ["TimerManager", "aggregation", "Timer", "우선순위 큐"],
              ["ServerMain", "dependency", "TimerManager", "Start·AddRepeat"],
              ["ServerMain", "dependency", "RefillCallback", "main의 lambda 등록"],
              ["Timer", "dependency", "RefillCallback", "보관한 callback 실행"],
              ["RefillCallback", "dependency", "SessionManager", "캡처한 포인터 사용"],
              ["SessionManager", "composition", "MapDataManager", "unique_ptr·GetMapDataManager"],
              ["MapDataManager", "data", "MapData", "raw pointer mapTable 순회"],
              ["MapData", "aggregation", "Enemy", "shared_ptr·부족 수량 생성"],
              ["MapDataManager", "dependency", "PacketMethod", "생성 패킷 구성"],
            ],
          },
        },
        {
          title: "패킷 라우팅과 DB 접근 경계",
          summary: "Packet ID별 게임 요청을 세션·월드·Queries 책임으로 나눠 네트워크 코드가 SQL 세부사항을 직접 갖지 않게 했습니다.",
          details: [
            ["설계 의도", "전송 계층과 게임 규칙, 영속화 변경이 서로 직접 전파되지 않게 합니다."],
            ["구현 방식", "PacketMethod가 사용자·맵 상태를 확인해 처리기를 선택하고 Queries가 Prepared Statement 기반 조회·저장을 담당합니다."],
          ],
          tradeoff: "현재 DB 쿼리는 동기 실행되어 네트워크 워커가 완료를 기다립니다. DB 작업 큐와 커넥션 풀로 I/O 처리와 DB 대기를 분리하고, 실패·타임아웃·재시도 정책을 명시하는 것이 개선 방향입니다.",
          diagram: {
            title: "요청 라우팅과 현재의 동기 DB 접근",
            zoomable: true,
            groups: [
              { title: "Transport", nodes: ["Session", "PacketHeader", "IOCPServer"] },
              { title: "Application", nodes: ["PacketMethod"] },
              { title: "Persistence", nodes: ["Queries", "DBManager"] },
            ],
            relations: [
              ["Session", "dependency", "PacketHeader", "메시지 경계 확인"],
              ["Session", "dependency", "IOCPServer", "완성 패킷 전달"],
              ["IOCPServer", "dependency", "PacketMethod", "PacketId별 처리"],
              ["PacketMethod", "aggregation", "Queries", "조회·저장 호출"],
              ["Queries", "dependency", "DBManager", "연결·mutex·Prepared Statement"],
            ],
          },
        },
      ],
      diagram: {
        title: "서버 계층 UML",
        direction: "TB",
        groups: [
          { title: "I/O", nodes: ["IOCPServer", "IOContext", "PacketHeader"] },
          { title: "Session", nodes: ["SessionManager", "Session"] },
          { title: "World", nodes: ["MapDataManager", "MapData", "Enemy", "TimerManager"] },
          { title: "Application", nodes: ["PacketMethod", "Queries"] },
        ],
        relations: [
          ["IOCPServer", "aggregation", "SessionManager", "연결 관리"],
          ["Session", "dependency", "IOContext", "비동기 작업 생성"],
          ["IOContext", "aggregation", "Session", "owner 공유 수명"],
          ["Session", "dependency", "PacketHeader", "수신 메시지 경계"],
          ["SessionManager", "composition", "MapDataManager", "월드 경계"],
          ["MapData", "aggregation", "Session", "브로드캐스트 범위"],
          ["MapData", "aggregation", "Enemy", "게임 상태"],
          ["PacketMethod", "dependency", "Queries", "영속화 경계"],
        ],
      },
    },
    {
      id: "database",
      label: "DATABASE",
      title: "MariaDB 게임 상태 영속화",
      summary: "로그인 확인을 넘어 계정·캐릭터·인벤토리·퀘스트를 관계형 상태로 분리하고, 런타임 객체와 영속 데이터 사이의 변환 경계를 만들었습니다.",
      keywords: ["쿼리 기반 논리 모델", "Prepared Statement", "정의 ID", "정상 로그아웃 요청"],
      responsibilities: [
        ["UserAccount", "로그인 ID와 인증 정보를 보관하는 사용자 기준입니다."],
        ["UserInfo", "맵·위치·튜토리얼·전투 스탯을 캐릭터 상태로 보관합니다."],
        ["Inventory", "아이템 정의 ID·수량·슬롯·장착 여부를 사용자별 행으로 저장합니다."],
        ["UserQuest", "퀘스트 수락·완료·보상 상태를 관리합니다."],
        ["UserQuestProgress", "퀘스트의 조건별 현재 진행 수치를 분리해 저장합니다."],
        ["MapInfo", "플레이어와 몬스터 스폰 정보 및 맵별 최대 개체 수의 기준입니다."],
      ],
      flow: ["DB 조회", "Session 상태 구성", "패킷 전송", "DataCenter 보관", "도착 데이터 반영", "경로별 저장 요청"],
      notes: [
        ["복원", "ScriptableObject의 정의 ID와 DB 진행 상태를 결합해 아이템·퀘스트 런타임 인스턴스를 구성합니다."],
        ["값 바인딩", "Prepared Statement로 쿼리 구조와 값 바인딩을 분리합니다."],
      ],
      tradeoff: "DDL이 없어 실제 PK/FK 제약·카디널리티·SQL 자료형은 확정하지 않았습니다. 스키마 SQL과 마이그레이션을 함께 관리해 물리 제약을 확인하고, 보상·제작·퀘스트 완료의 다중 테이블 트랜잭션과 주기 저장·DB 작업 큐, 누락 데이터의 기본 상태 정책을 보강하는 것이 개선 방향입니다.",
      features: [
        {
          title: "계정·캐릭터 식별과 로그인 복원",
          summary: "인증 정보와 플레이 상태를 분리하고 로그인 시 캐릭터·맵·기본 스탯을 하나의 복원 흐름으로 구성합니다.",
          details: [
            ["테이블 경계", "UserAccount의 인증 정보와 UserInfo의 맵·위치·튜토리얼·스탯을 UserID로 JOIN합니다."],
            ["복원 방식", "로그인 성공 후 UserInfo와 MapInfo를 조회해 세션 상태를 만들고 클라이언트 DataCenter로 전달합니다."],
          ],
          tradeoff: "현재 인증은 고정 솔트와 평문 TCP를 사용합니다. 사용자별 솔트와 TLS로 인증·전송 보안을 보강하고, 스키마 SQL로 계정과 캐릭터의 실제 제약 관계를 확인하는 것이 개선 방향입니다.",
          diagram: {
            title: "로그인 조회 대상과 세션 복원",
            zoomable: true,
            groups: [
              { title: "Server Code", nodes: ["PacketMethod", "Queries", "Session"] },
              { title: "DB Tables", nodes: ["UserAccount", "UserInfo", "MapInfo"] },
            ],
            relations: [
              ["PacketMethod", "dependency", "Queries", "로그인 조회"],
              ["Queries", "data", "UserAccount", "인증 데이터"],
              ["Queries", "data", "UserInfo", "캐릭터 상태"],
              ["Queries", "data", "MapInfo", "저장 위치가 NULL이면 스폰 좌표"],
              ["PacketMethod", "dependency", "Session", "UserId·MapId·위치 설정"],
            ],
          },
        },
        {
          title: "인벤토리·장비 상태",
          summary: "아이템 정의 자체가 아니라 사용자별 보유량·슬롯·장착 여부만 행 단위로 저장합니다.",
          details: [
            ["테이블 경계", "Inventory가 UserID와 ItemID를 연결하고 Amount·SlotIndex·IsEquipped를 플레이 상태로 보관합니다."],
            ["복원 방식", "DB의 ItemID와 클라이언트 ScriptableObject 정의를 결합해 런타임 아이템과 슬롯을 재구성합니다."],
            ["정의 연결", "클라이언트의 아이템 정의 ID로 보유 상태를 연결해 정의 데이터의 중복 저장을 줄였습니다."],
          ],
          tradeoff: "현재 항목만 REPLACE하고 제거된 행은 DELETE하지 않아 수량이 0이 된 항목이 DB에 남을 수 있습니다. 삭제 행 정리와 저장 완료 ACK를 추가하고, 클라이언트·DB의 정의 ID 호환성을 함께 검증하는 것이 개선 방향입니다.",
          diagram: {
            title: "인벤토리 행 조회와 장착 상태 저장",
            zoomable: true,
            groups: [
              { title: "Server Code", nodes: ["PacketMethod", "Queries", "DBManager"] },
              { title: "Packet Struct", nodes: ["PKT_INVENTORY_ITEM"] },
              { title: "DB Table", nodes: ["Inventory"] },
            ],
            relations: [
              ["PacketMethod", "dependency", "Queries", "로그인 조회·저장 요청"],
              ["PacketMethod", "dependency", "PKT_INVENTORY_ITEM", "ItemID·수량·슬롯·장착 상태"],
              ["Queries", "dependency", "PKT_INVENTORY_ITEM", "저장 값 읽기"],
              ["Queries", "data", "Inventory", "UserID별 SELECT·REPLACE"],
              ["Queries", "dependency", "DBManager", "연결과 쿼리 잠금"],
            ],
          },
        },
        {
          title: "퀘스트·조건별 진행 상태",
          summary: "퀘스트의 완료 상태와 반복 가능한 조건 진행도를 서로 다른 관계로 분리했습니다.",
          details: [
            ["테이블 경계", "UserQuest는 수락·완료·보상 상태를, UserQuestProgress는 ConditionIndex별 CurrentCount를 저장합니다."],
            ["복원 방식", "퀘스트 정의 ID에 조건별 진행 행을 결합해 QuestProgressData를 다시 구성합니다."],
          ],
          tradeoff: "진행도는 기존 행을 DELETE한 뒤 여러 INSERT로 저장하므로 실패 시 일부만 반영될 수 있습니다. 상태·진행도와 보상 플래그·인벤토리 지급을 트랜잭션으로 묶고, 저장 실패와 중복 보상 요청을 테스트하는 것이 개선 방향입니다.",
          diagram: {
            title: "퀘스트 상태와 조건별 진행 행",
            zoomable: true,
            groups: [
              { title: "Server Code", nodes: ["PacketMethod", "Queries"] },
              { title: "Packet Struct", nodes: ["PKT_QUEST_DATA"] },
              { title: "DB Tables", nodes: ["UserQuest", "UserQuestProgress"] },
            ],
            relations: [
              ["PacketMethod", "dependency", "Queries", "조회·초기화·저장"],
              ["Queries", "dependency", "PKT_QUEST_DATA", "완료·보상·조건별 수량 읽기"],
              ["Queries", "data", "UserQuest", "완료·보상 상태 REPLACE"],
              ["Queries", "data", "UserQuestProgress", "기존 행 DELETE 후 INSERT"],
              ["UserQuest", "data", "UserQuestProgress", "UserID·QuestId로 조회 JOIN"],
            ],
          },
        },
        {
          title: "맵·몬스터 스폰 기준",
          summary: "플레이어의 현재 위치와 월드의 스폰 정의를 MapInfo를 중심으로 연결했습니다.",
          details: [
            ["테이블 경계", "MapInfo는 플레이어·몬스터 스폰 좌표와 최대 개체 수를, Monster는 맵에서 생성할 몬스터 종류를 가리킵니다."],
            ["서버 연결", "서버 시작 시 전체 맵의 스폰 기준을 조회해 MapData를 등록합니다. 맵 진입·이동 시에는 등록된 맵을 조회하고 세션의 현재 맵과 위치를 갱신합니다."],
          ],
          tradeoff: "정적 월드 정의가 커지면 DB 조회와 런타임 스폰 상태의 변경 범위가 넓어집니다. 몬스터 스폰을 담당하는 소형 풀을 모듈화하고, 각 풀의 범위 안에서 몬스터 무리가 자동으로 생성되도록 확장하는 것이 개선 방향입니다.",
          diagram: {
            title: "맵 정의 조회와 서버 월드 등록",
            zoomable: true,
            groups: [
              { title: "DB Tables", nodes: ["MapInfo", "Monster"] },
              { title: "Load Data", nodes: ["Queries", "MapInitialInfo"] },
              { title: "Runtime World", nodes: ["MapData", "MapDataManager"] },
            ],
            relations: [
              ["Queries", "data", "MapInfo", "스폰 좌표·최대 수"],
              ["Queries", "data", "Monster", "MapId로 종류 조회"],
              ["Queries", "dependency", "MapInitialInfo", "맵별 조회 결과 구성"],
              ["MapInitialInfo", "data", "MapData", "main에서 생성자에 전달"],
              ["MapDataManager", "aggregation", "MapData", "main에서 MapId별 등록"],
            ],
          },
        },
        {
          title: "저장 시점과 일관성",
          summary: "위치·맵 저장과 정상 로그아웃의 상태 저장 요청을 경로별로 나눴습니다.",
          details: [
            ["현재 구현", "맵 변경 요청과 서버 연결 종료 시 맵·위치를 저장합니다. 클라이언트는 정상 종료 요청 때 인벤토리·스탯·퀘스트 저장 패킷을 보내며, 서버가 각 요청에 대해 DB 행을 갱신합니다."],
          ],
          tradeoff: "저장 완료 ACK 없이 종료가 이어져 비정상 종료에서는 전체 상태가 남지 않을 수 있습니다. 인벤토리의 삭제 행 정리와 퀘스트 트랜잭션도 필요합니다. 저장 완료 확인·중요 이벤트 체크포인트·주기 저장·트랜잭션·비동기 DB 작업 큐를 보강하고 종료 유형별 복원을 검증하는 것이 개선 방향입니다.",
          diagram: {
            title: "저장 요청 경로와 테이블별 반영",
            zoomable: true,
            groups: [
              { title: "Client Request", nodes: ["NetworkClient"] },
              { title: "Server Entry Points", nodes: ["Session", "PacketMethod"] },
              { title: "Persistence", nodes: ["Queries", "DBManager"] },
              { title: "DB Tables", nodes: ["UserInfo", "Inventory", "UserQuest", "UserQuestProgress"] },
            ],
            relations: [
              ["NetworkClient", "data", "PacketMethod", "정상 로그아웃 상태 저장 요청"],
              ["Session", "dependency", "Queries", "Close에서 위치·맵만 저장"],
              ["PacketMethod", "dependency", "Queries", "맵 이동·상태 저장 요청"],
              ["Queries", "dependency", "DBManager", "동기 쿼리 실행"],
              ["Queries", "data", "UserInfo", "위치·맵·스탯·튜토리얼"],
              ["Queries", "data", "Inventory", "아이템 행"],
              ["Queries", "data", "UserQuest", "퀘스트 상태"],
              ["Queries", "data", "UserQuestProgress", "조건별 수량"],
            ],
          },
        },
      ],
      diagram: {
        kind: "logical",
        caption: "Mermaid 논리 모델 · 쿼리에서 확인한 컬럼·조회 연결 / 물리 제약 미확인",
        zoomable: true,
        source: String.raw`classDiagram
    direction LR
    class UserAccount {
        UserID
        PasswordHash
        Salt
    }
    class UserInfo {
        UserID
        MapId
        PosX
        PosY
        PosZ
        TutorialStep
        MaxHP
        HP
        AttackPower
        DefencePower
        Speed
    }
    class Inventory {
        UserID
        ItemID
        Amount
        SlotIndex
        IsEquipped
    }
    class UserQuest {
        UserID
        QuestId
        IsCompleted
        RewardClaimed
    }
    class UserQuestProgress {
        UserID
        QuestId
        ConditionIndex
        CurrentCount
    }
    class MapInfo {
        MapId
        SpawnX
        SpawnY
        SpawnZ
        SpawnEnemyX
        SpawnEnemyY
        SpawnEnemyZ
        SpawnEnemyRadius
        MaxEnemyCount
    }
    class Monster {
        MonsterId
        MapId
    }
    UserAccount ..> UserInfo : UserID JOIN
    UserAccount ..> Inventory : UserID 기준 조회
    UserAccount ..> UserQuest : UserID 기준 조회
    UserQuest ..> UserQuestProgress : UserID + QuestId JOIN
    UserInfo ..> MapInfo : MapId JOIN
    MapInfo ..> Monster : MapId JOIN`,
        title: "게임 상태 테이블의 쿼리 기반 논리 모델",
      },
    },
  ],
};

const everwindProject = projects["project-1"];
const clientDocument = everwindDesignDocument.technicalDocs.find((item) => item.id === "client");
const serverDocument = everwindDesignDocument.technicalDocs.find((item) => item.id === "server");
const databaseDocument = everwindDesignDocument.technicalDocs.find((item) => item.id === "database");

// Move only the requested topics; keep their verified descriptions and diagrams.
const assemblyTitle = "Unity 메인 스레드와 지연 데이터 조립";
const assemblyFeature = everwindProject.coreFeatures.find((item) => item.title === assemblyTitle);
const assemblyDesign = everwindDesignDocument.coreFeatures.find((item) => item.title === assemblyTitle);
const receiveFeature = clientDocument.features.find((item) => item.title === "네트워크 수신과 Unity 반영");
receiveFeature.title = assemblyTitle;
receiveFeature.summary = assemblyDesign.intent;
receiveFeature.details = [
  ["해결하려는 문제", assemblyDesign.problem],
  ...assemblyDesign.decisions,
  ["구현 결과", assemblyDesign.result],
];
receiveFeature.tradeoff = assemblyDesign.tradeoff;
receiveFeature.media = assemblyFeature.video;
everwindProject.coreFeatures = everwindProject.coreFeatures.filter((item) => item.title !== assemblyTitle);
everwindDesignDocument.coreFeatures = everwindDesignDocument.coreFeatures.filter((item) => item.title !== assemblyTitle);

const contentDesign = everwindDesignDocument.coreFeatures.find((item) => item.title === "데이터 중심 RPG 콘텐츠 확장");
contentDesign.implementationSections = clientDocument.features.filter((item) => ["스킬·아이템·장비·제작", "팝업·인벤토리·장비·제작 UI"].includes(item.title));
clientDocument.features = clientDocument.features.filter((item) => !contentDesign.implementationSections.includes(item));
contentDesign.decisions.push(
  ["호출 측의 경계", "스킬 실행은 Skill, 아이템 사용은 IUsableItem, 튜토리얼 단계는 ITutorialStep으로 요청합니다. 호출 측은 공통 계약을 사용하고, 구체적인 행동은 파생 클래스가 담당합니다."],
);
contentDesign.implementationSections.push(
  {
    title: "스킬 계약과 단일·범위 공격의 다형성",
    summary: "전투 관리자는 공통 스킬 타입으로 실행을 요청하고, 타격 방식은 파생 스킬이 결정합니다.",
    emphasis: ["공통 스킬 타입", "파생 스킬", "범위 공격", "변경 범위"],
    details: [
      ["공통 경로", "추상 Skill이 실행 계약과 기본 타깃·피해 처리 경로를 제공합니다. CombatManager는 현재 선택된 Skill에 실행을 요청하므로 구체적인 스킬 클래스마다 호출 코드를 복제하지 않습니다."],
      ["파생 책임", "NormalSkill·SmashSkill은 Skill을 상속하고, Windmill은 범위 공격용 중간 베이스 AreaSkill을 상속합니다. 각 파생 스킬은 공격 시작, 타격 시점과 대상 선택의 차이를 구현합니다."],
      ["변경 범위", "새 공격은 파생 스킬과 필요한 프리팹·애니메이션 연결을 추가합니다. 공통 피해 계산은 재사용하지만 스킬 선택·연결 지점과 애니메이션 분기는 함께 확인해야 합니다."],
    ],
    diagram: {
      title: "공통 스킬 계약과 공격 유형 확장",
      direction: "TB",
      zoomable: true,
      groups: [
        { title: "Caller", nodes: ["CombatManager"] },
        { title: "Common Contract", nodes: ["Skill", "AreaSkill"] },
        { title: "Concrete Skills", nodes: ["NormalSkill", "SmashSkill", "Windmill"] },
      ],
      relations: [
        ["CombatManager", "aggregation", "Skill", "선택된 스킬 실행"],
        ["AreaSkill", "inheritance", "Skill"],
        ["NormalSkill", "inheritance", "Skill"],
        ["SmashSkill", "inheritance", "Skill"],
        ["Windmill", "inheritance", "AreaSkill"],
      ],
    },
  },
  {
    title: "튜토리얼 단계 계약과 등록 기반 확장",
    summary: "단계의 진입·갱신·종료는 공통 계약으로 실행하고, 목표 판정과 이벤트 구독은 개별 단계에 둡니다.",
    emphasis: ["공통 계약", "개별 단계", "단계표", "구독 해제"],
    details: [
      ["공통 수명주기", "TutorialGuide는 현재 단계를 ITutorialStep으로 보관합니다. 전환할 때 이전 단계의 종료를 호출하고 새 단계를 진입시키며, 매 프레임 현재 단계만 갱신합니다."],
      ["개별 규칙", "CameraStep·MoveStep·CombatStep·InteractStep·CraftStep·EquipStep이 같은 계약을 구현합니다. 입력이나 플레이 사건을 관찰하는 방식은 각 단계가 맡고, 종료 시 필요한 구독 해제를 수행합니다."],
      ["확장 지점", "새 단계는 구현 클래스와 TutorialStep 열거형·단계표 등록을 추가해 공통 전환 흐름에서 실행합니다."],
    ],
    diagram: {
      title: "튜토리얼 공통 계약과 단계별 구현",
      direction: "TB",
      zoomable: true,
      groups: [
        { title: "Guide", nodes: ["TutorialGuide", "ITutorialStep"] },
        { title: "Concrete Steps", nodes: ["CameraStep", "MoveStep", "CombatStep", "InteractStep", "CraftStep", "EquipStep"] },
      ],
      relations: [
        ["TutorialGuide", "aggregation", "ITutorialStep", "단계표와 현재 단계"],
        ...["CameraStep", "MoveStep", "CombatStep", "InteractStep", "CraftStep", "EquipStep"].map((step) => [step, "implementation", "ITutorialStep"]),
      ],
    },
  },
);

const timerImplementation = serverDocument.features.find((item) => item.title === "몬스터 월드와 타이머");
serverDocument.features = serverDocument.features.filter((item) => item !== timerImplementation);
const timerTitle = "서버 타이머와 맵별 몬스터 보충";
everwindProject.coreFeatures.push({
  title: timerTitle,
  summary: "시간 기반 작업을 I/O 처리와 분리하고, 주기적으로 부족한 몬스터만 보충합니다.",
  emphasis: ["타이머 전용 스레드", "실행 시각", "우선순위 큐", "10초", "부족한 수량", "신규 인스턴스"],
  why: "몬스터 리필처럼 일정 시간이 지나야 실행할 작업을 네트워크 요청이 올 때만 처리하면, 플레이어 입력 여부에 따라 월드 갱신 시점이 달라집니다. I/O 완료를 처리하는 워커에서 시간을 기다리게 하는 것도 다른 접속의 처리를 지연시킬 수 있어, 시간 작업을 별도로 관리할 필요가 있었습니다.",
  how: "타이머 전용 스레드와 실행 시각 기준 우선순위 큐를 두고, 작업이 없거나 실행 시각 전이면 조건 변수로 대기합니다. 콜백은 큐 잠금을 해제한 뒤 실행하며 반복 작업은 다음 시각을 갱신해 다시 등록합니다. 현재 서버는 10초마다 모든 맵을 확인해 최대 수량 대비 부족한 수량만 생성하고, 신규 인스턴스 패킷만 같은 맵 사용자에게 전달합니다.",
  video: {
    src: "assets/videos/everwind-server-timer-refill.mp4",
    title: "서버 타이머 · 몬스터 처치 후 스폰 로그와 월드 보충",
  },
});
everwindDesignDocument.coreFeatures.push({
  title: timerTitle,
  intent: "접속 이벤트와 무관하게 월드의 주기 작업을 실행하고, 타이머와 게임 규칙의 책임을 나눈다.",
  keywords: ["전용 스레드", "우선순위 큐", "조건 변수", "반복 콜백", "증분 스폰"],
  problem: everwindProject.coreFeatures.at(-1).why,
  decisions: [
    ["시간 기준", "steady_clock의 실행 시각으로 작업을 정렬하고, 단발 작업과 반복 작업을 같은 큐로 관리합니다."],
    ["대기와 실행", "빈 큐에서는 조건 변수로 대기하고 가장 이른 실행 시각까지 wait_until합니다. 새 작업 등록 시 알림을 보내며, 콜백 실행 중에는 큐 잠금을 유지하지 않습니다."],
    ["반복 정책", "반복 작업은 실행 후 기존 예정 시각에 간격을 더해 다시 등록합니다."],
    ["게임 규칙", "서버 시작 시 10초 간격 몬스터 리필을 등록합니다. 타이머는 호출 시점만 결정하고, 맵 관리자는 부족한 개체 생성과 해당 맵에 신규 스폰 패킷을 전파하는 일을 맡습니다."],
  ],
  result: "클라이언트 입력이 없어도 서버가 맵별 몬스터 수를 보충하며, 전체 목록을 반복 전송하지 않고 새로 생성된 개체만 전달합니다.",
  tradeoff: "콜백이 하나의 타이머 스레드에서 순차 실행되어 긴 작업은 후속 실행을 늦출 수 있습니다. 종료 함수는 스레드를 깨워 합류하지만 main의 종료 경로와 명시적으로 연결하는 보완이 필요합니다. 긴 작업의 분리·실행 지연 측정·종료 정리를 보강하고, 몬스터 이동·공격 판정을 서버 권위로 이전하는 것이 개선 방향입니다.",
  diagram: timerImplementation.diagram,
});

const coreFeatureOrder = [
  "데이터 중심 RPG 콘텐츠 확장",
  "IOCP 비동기 세션과 패킷 수명주기",
  "맵 단위 멀티플레이 동기화",
  "재접속 가능한 게임 상태 영속화",
  "상태 머신 기반 전투 흐름",
  "이벤트 기반 퀘스트·튜토리얼",
  timerTitle,
];
everwindProject.coreFeatures = coreFeatureOrder.map((title) => {
  const feature = everwindProject.coreFeatures.find((item) => item.title === title);
  feature.keywords = everwindDesignDocument.coreFeatures.find((item) => item.title === title).keywords;
  return feature;
});
everwindDesignDocument.coreFeatures = coreFeatureOrder.map((title) => everwindDesignDocument.coreFeatures.find((item) => item.title === title));
everwindProject.troubleshooting = [0, 1, 2, 4, 3, 5, 6].map((index) => everwindProject.troubleshooting[index]);
const startupImplementation = clientDocument.features.find((item) => item.title === "코어 초기화와 월드 조립");
clientDocument.features = clientDocument.features.filter((item) => item !== startupImplementation);
serverDocument.features = serverDocument.features.filter((item) => item.title !== "맵 단위 세션과 멀티플레이 전파");
const hudImplementation = clientDocument.features.find((item) => item.title === "UI 이벤트와 HUD·미니맵·전투 피드백");
const mapCleanupDetail = hudImplementation.details.find(([label]) => label === "맵 전환·한계");
const minimapDetail = hudImplementation.details.find(([label]) => label === "미니맵");
hudImplementation.title = "UI 이벤트와 HUD·전투 피드백";
hudImplementation.emphasis = hudImplementation.emphasis.filter((keyword) => !["미니맵", "맵 전환"].includes(keyword));
hudImplementation.details = hudImplementation.details.filter(([label]) => !["미니맵", "맵 전환·한계"].includes(label));
clientDocument.notes = clientDocument.notes.filter(([label]) => label !== "초기화");
const combatImplementation = clientDocument.features.find((item) => item.title === "플레이어 상태와 전투");
combatImplementation.details = combatImplementation.details.filter(([label]) => label !== "변경 지점");
const questImplementation = clientDocument.features.find((item) => item.title === "퀘스트·튜토리얼 이벤트");
questImplementation.details = questImplementation.details.filter(([label]) => label !== "변경 지점");

const coreFeatureImplementationTitles = {
  client: new Set(["플레이어 상태와 전투", "퀘스트·튜토리얼 이벤트"]),
  server: new Set(["IOCP 완료 통지와 세션 수명", "TCP 패킷 프레이밍과 송신 큐"]),
  database: new Set([
    "계정·캐릭터 식별과 로그인 복원",
    "인벤토리·장비 상태",
    "퀘스트·조건별 진행 상태",
    "저장 시점과 일관성",
  ]),
};
clientDocument.features = clientDocument.features.filter((item) => !coreFeatureImplementationTitles.client.has(item.title));
serverDocument.features = serverDocument.features.filter((item) => !coreFeatureImplementationTitles.server.has(item.title));
databaseDocument.features = databaseDocument.features.filter((item) => !coreFeatureImplementationTitles.database.has(item.title));

clientDocument.summary = "네트워크 수신과 메인 스레드 반영을 연결하고, 캐릭터 상태·전투·아이템·퀘스트·UI를 관리하는 Unity 클라이언트 구조입니다.";
clientDocument.keywords = ["초기화", "네트워크", "상태 머신", "전투·스킬", "아이템", "퀘스트·튜토리얼", "UI"];
clientDocument.notes = [
  ["반영 경계", "네트워크 데이터는 DataCenter에 보관하고 Unity 객체와 UI 변경은 메인 스레드 작업으로 전달합니다."],
];
clientDocument.tradeoff = "네트워크 데이터의 도착 완료와 씬 준비를 구분하는 명시적 배리어가 필요합니다. UI 구독 해제와 월드 재조립 실패 경로도 자동 검증할 수 있도록 초기화 상태와 테스트를 보강하는 것이 개선 방향입니다.";
clientDocument.architectureTitle = "클라이언트 모듈 책임 오버뷰";
clientDocument.diagram = {
  title: "클라이언트 모듈 단위 구조 UML",
  zoomable: true,
  direction: "LR",
  routing: "elk",
  groups: [
    { title: "Lifecycle", nodes: ["SingletonManager", "SingletonBasest", "SceneLoader", "WorldLoader"] },
    { title: "Network Boundary", nodes: ["NetworkClient", "PacketMethod", "DataCenter", "UnityMainThreadDispatcher"] },
    { title: "Gameplay", nodes: ["Player", "PlayerStateContexter", "CombatManager", "EnemySpawner", "OtherPlayerManager"] },
    { title: "Content", nodes: ["ItemMediator", "QuestManager", "TutorialGuide", "PlayEvents"] },
    { title: "Presentation", nodes: ["UIEvents", "PopUpUIManager", "DisplayUIManager", "AnimationContexter"] },
  ],
  relations: [
    ["SingletonManager", "aggregation", "SingletonBasest", "등록 목록·우선순위 Init"],
    ["SceneLoader", "dependency", "SingletonManager", "씬 로드 후 InitializeIngame"],
    ["SceneLoader", "dependency", "DataCenter", "loginData·대기 큐 조회"],
    ["SceneLoader", "dependency", "WorldLoader", "InitializeWorld 호출"],
    ["WorldLoader", "dependency", "DataCenter", "MapTable·MonsterTable 조회"],
    ["WorldLoader", "dependency", "OtherPlayerManager", "원격 플레이어 등록·정리"],
    ["WorldLoader", "dependency", "EnemySpawner", "몬스터 등록·정리"],
    ["NetworkClient", "dependency", "PacketMethod", "PacketType별 정적 처리 호출"],
    ["PacketMethod", "data", "DataCenter", "수신 데이터 기록"],
    ["PacketMethod", "dependency", "UnityMainThreadDispatcher", "Action Enqueue"],
    ["PacketMethod", "dependency", "WorldLoader", "큐 Action에서 월드 갱신"],
    ["Player", "dependency", "PlayerStateContexter", "GetComponent·상태 조회"],
    ["Player", "dependency", "CombatManager", "GetComponent·전투 호출"],
    ["CombatManager", "event", "UIEvents", "쿨다운·피드백"],
    ["PlayEvents", "event", "QuestManager", "처치·채집·제작 구독"],
    ["QuestManager", "event", "UIEvents", "진행 상태"],
    ["UIEvents", "event", "DisplayUIManager", "HUD 반영"],
    ["UIEvents", "event", "PopUpUIManager", "사망 UI 열기·닫기"],
    ["PopUpUIManager", "data", "UIEvents", "팝업 상태 기록"],
    ["ItemMediator", "dependency", "PopUpUIManager", "Inventory.PutItem 호출"],
    ["TutorialGuide", "data", "DataCenter", "TutorialStep 읽기·쓰기"],
    ["PlayerStateContexter", "dependency", "AnimationContexter", "상태 표현"],
  ],
};
clientDocument.architectureDetails = clientDocument.features
  .filter((feature) => feature.diagram)
  .map((feature) => ({
    title: feature.title,
    summary: feature.summary,
    diagram: feature.diagram,
  }));
serverDocument.summary = "IOCP 비동기 통신으로 요청을 받고, 패킷 처리·맵 관리·몬스터 보충·DB 조회와 저장을 연결하는 C++ 서버 구조입니다.";
serverDocument.keywords = ["IOCP", "Session", "IOContext", "MapData", "Timer", "Queries", "DBManager"];
serverDocument.notes = [
  ["레이어 경계", "IOCP 완료 처리는 PacketMethod에 요청을 넘기고, 게임 규칙과 SQL 실행은 각각 월드 객체와 Queries 경계에서 처리합니다."],
];
serverDocument.tradeoff = "현재 DB 쿼리는 네트워크 워커에서 동기 실행됩니다. DB 작업 큐와 커넥션 풀, 실패·타임아웃·재시도 정책을 추가해 패킷 처리와 저장 대기를 분리하는 것이 개선 방향입니다.";
serverDocument.architectureTitle = "서버 계층별 책임 오버뷰";
serverDocument.diagram = {
  title: "서버 전체 구조 UML",
  zoomable: true,
  direction: "LR",
  routing: "elk",
  groups: [
    { title: "Bootstrap", nodes: ["ServerMain"] },
    { title: "Transport", nodes: ["IOCPServer", "IOContext", "PacketHeader"] },
    { title: "Sessions", nodes: ["SessionManager", "Session"] },
    { title: "Application", nodes: ["PacketMethod"] },
    { title: "World", nodes: ["MapDataManager", "MapData", "Enemy"] },
    { title: "Schedule", nodes: ["TimerManager", "Timer"] },
    { title: "Persistence", nodes: ["Queries", "DBManager"] },
  ],
  relations: [
    ["ServerMain", "dependency", "DBManager", "stack 생성·Connect"],
    ["ServerMain", "dependency", "IOCPServer", "new·Initialize"],
    ["ServerMain", "dependency", "PacketMethod", "new(db, server)"],
    ["ServerMain", "dependency", "SessionManager", "new(packetMethod)"],
    ["ServerMain", "dependency", "TimerManager", "new·Start·AddRepeat"],
    ["ServerMain", "dependency", "MapDataManager", "맵 등록·10초 리필 콜백"],
    ["IOCPServer", "dependency", "SessionManager", "raw pointer·세션 등록"],
    ["IOCPServer", "dependency", "PacketMethod", "raw pointer·HandlePacket"],
    ["IOCPServer", "dependency", "Session", "AcceptLoop에서 make_shared"],
    ["SessionManager", "aggregation", "Session", "unordered_map shared_ptr"],
    ["Session", "dependency", "IOContext", "PostRecv·PostSend에서 new"],
    ["IOContext", "aggregation", "Session", "owner shared_ptr"],
    ["Session", "dependency", "PacketHeader", "수신 패킷 프레이밍"],
    ["Session", "dependency", "IOCPServer", "OnPacketReceived·Close 정리"],
    ["SessionManager", "composition", "MapDataManager", "unique_ptr"],
    ["MapDataManager", "data", "MapData", "raw pointer mapTable"],
    ["MapData", "data", "Session", "vector weak_ptr"],
    ["MapData", "aggregation", "Enemy", "unordered_map shared_ptr"],
    ["PacketMethod", "dependency", "MapDataManager", "server 경유 월드 처리"],
    ["TimerManager", "aggregation", "Timer", "priority_queue shared_ptr"],
    ["PacketMethod", "composition", "Queries", "constructor new·destructor delete"],
    ["Session", "dependency", "Queries", "Close에서 위치·맵 저장"],
    ["Queries", "dependency", "DBManager", "reference·connection·mutex"],
  ],
};
serverDocument.architectureDetails = [
  {
    title: "요청 처리 순서",
    summary: "IOCP 완료 통지부터 패킷 복원·라우팅·월드 또는 DB 처리·응답 송신까지의 실행 순서입니다.",
    diagram: {
      title: "IOCP 요청 처리 시퀀스",
      zoomable: true,
      source: String.raw`sequenceDiagram
    participant C as Unity Client
    participant I as IOCPServer::WorkerLoop
    participant S as Session
    participant P as PacketMethod
    participant M as MapDataManager
    participant Q as Queries
    C->>S: TCP 요청 바이트·WSARecv 완료
    I->>S: GetQueuedCompletionStatus 후 OnRecvCompleted
    S->>S: 누적 버퍼에 추가
    S->>S: PacketHeader·길이 검증
    S->>I: ProcessPacket → OnPacketReceived
    I->>P: HandlePacket(PacketId)
    alt 월드 상태 요청
        P->>M: 맵·세션·몬스터 상태 처리
        M-->>P: 처리 결과
    else 조회·저장 요청
        P->>Q: Prepared Statement 실행
        Q-->>P: 조회·저장 결과
    end
    P->>S: 응답 패킷 Send
    S->>S: 세션별 송신 큐 직렬화
    S->>S: WSASend 등록
    I-->>S: Send 완료 통지 → OnSendCompleted
    S->>S: 큐 pop 후 다음 WSASend`,
    },
  },
  {
    title: "스레드와 소유권 경계",
    summary: "Accept·IOCP·Timer 스레드와 객체 소유 관계",
    diagram: {
      title: "서버 스레드·소유권 UML",
      zoomable: true,
      direction: "LR",
      routing: "elk",
      groups: [
        { title: "Bootstrap", nodes: ["ServerMain"] },
        { title: "Execution", nodes: ["AcceptThread", "IOCPWorkers", "TimerThread"] },
        { title: "Transport Ownership", nodes: ["IOCPServer", "SessionManager", "Session", "IOContext"] },
        { title: "World Ownership", nodes: ["MapDataManager", "MapData", "Enemy"] },
        { title: "Application", nodes: ["PacketMethod", "TimerManager", "Queries", "DBManager"] },
      ],
      relations: [
        ["IOCPServer", "composition", "AcceptThread", "std::thread acceptThread_"],
        ["IOCPServer", "composition", "IOCPWorkers", "vector std::thread workerThreads_"],
        ["TimerManager", "composition", "TimerThread", "std::thread timerThread"],
        ["AcceptThread", "dependency", "Session", "accept 후 make_shared"],
        ["IOCPWorkers", "dependency", "IOContext", "완료 통지에서 context 복원"],
        ["IOCPWorkers", "dependency", "Session", "context owner로 콜백"],
        ["SessionManager", "aggregation", "Session", "unordered_map shared_ptr"],
        ["Session", "dependency", "IOContext", "Recv·Send마다 new·완료 워커에서 delete"],
        ["IOContext", "aggregation", "Session", "shared_ptr owner"],
        ["SessionManager", "composition", "MapDataManager", "unique_ptr"],
        ["MapDataManager", "data", "MapData", "raw pointer mapTable"],
        ["MapData", "data", "Session", "vector weak_ptr"],
        ["MapData", "aggregation", "Enemy", "unordered_map shared_ptr"],
        ["ServerMain", "dependency", "TimerManager", "Start·AddRepeat"],
        ["ServerMain", "dependency", "MapDataManager", "lambda에서 RefillEnemyAllMap"],
        ["PacketMethod", "composition", "Queries", "new·delete"],
        ["Queries", "dependency", "DBManager", "reference·mutex"],
      ],
    },
  },
];

databaseDocument.title = "MariaDB 전체 게임 상태 테이블";
databaseDocument.summary = "계정·캐릭터·인벤토리·퀘스트 진행을 저장하고, 맵과 몬스터 스폰 정보를 관리하는 데이터베이스 구조입니다.";
databaseDocument.keywords = ["UserAccount", "UserInfo", "Inventory", "UserQuest", "UserQuestProgress", "MapInfo", "Monster"];
databaseDocument.architectureTitle = "전체 테이블 관계 구조";
databaseDocument.notes = [];
databaseDocument.tradeoff = "DDL이 없어 실제 PK·FK 제약과 SQL 자료형은 확정하지 않았습니다. 스키마와 마이그레이션을 함께 관리하고, 보상·제작·퀘스트 완료처럼 여러 테이블을 함께 갱신하는 작업에는 트랜잭션과 실패 복구 정책을 보강하는 것이 개선 방향입니다.";
databaseDocument.diagram = {
  kind: "er",
  title: "전체 게임 상태 테이블 ERD",
  caption: "Mermaid ERD · 물리 제약 미확인",
  zoomable: true,
  source: String.raw`erDiagram
    direction LR
    UserAccount {
        key UserID PK "조회 기준"
        value PasswordHash "인증 값"
        value Salt "해시 솔트"
    }
    UserInfo {
        key UserID PK "사용자 연결"
        key MapId "현재 맵"
        value PosX "위치 X"
        value PosY "위치 Y"
        value PosZ "위치 Z"
        value TutorialStep "튜토리얼 단계"
        value MaxHP "최대 체력"
        value HP "현재 체력"
        value AttackPower "공격력"
        value DefencePower "방어력"
        value Speed "이동 속도"
    }
    Inventory {
        key UserID "사용자 연결"
        key ItemID "아이템 정의"
        value Amount "수량"
        value SlotIndex "슬롯"
        value IsEquipped "장착 여부"
    }
    UserQuest {
        key UserID "사용자 연결"
        key QuestId "퀘스트 정의"
        value IsCompleted "완료 여부"
        value RewardClaimed "보상 수령"
    }
    UserQuestProgress {
        key UserID "사용자 연결"
        key QuestId "퀘스트 정의"
        key ConditionIndex "조건 순서"
        value CurrentCount "현재 수치"
    }
    MapInfo {
        key MapId PK "맵 정의"
        value SpawnX "플레이어 X"
        value SpawnY "플레이어 Y"
        value SpawnZ "플레이어 Z"
        value SpawnEnemyX "몬스터 X"
        value SpawnEnemyY "몬스터 Y"
        value SpawnEnemyZ "몬스터 Z"
        value SpawnEnemyRadius "생성 반경"
        value MaxEnemyCount "최대 개체 수"
    }
    Monster {
        key MonsterId "몬스터 정의"
        key MapId "맵 연결"
    }
    UserAccount ||--|| UserInfo : "UserID 조회"
    UserAccount ||--o{ Inventory : "UserID 조회"
    UserAccount ||--o{ UserQuest : "UserID 조회"
    UserQuest ||--o{ UserQuestProgress : "UserID·QuestId JOIN"
    UserInfo }o--|| MapInfo : "MapId JOIN"
    MapInfo ||--o{ Monster : "MapId JOIN"`,
};

everwindDesignDocument.troubleshooting = [
  {
    keywords: ["등록/초기화 분리", "우선순위", "서비스/인게임", "씬 수명"],
    decisions: [
      ["등록 시점", "SingletonBase의 Awake는 인스턴스를 확정하고 SingletonManager에 등록합니다. 실제 초기화는 별도 Init 계약으로 두어, 등록된 객체가 반드시 준비된 객체라는 가정을 없앴습니다."],
      ["두 초기화 단계", "우선순위가 음수인 매니저는 서비스 목록에, 나머지는 인게임 목록에 넣습니다. 각 목록은 Priority 순으로 정렬해 Init을 호출하고, 서비스 목록은 매니저의 Start에서 먼저 실행합니다."],
      ["월드 이후 준비", "SceneLoader는 씬 로딩을 기다린 뒤 WorldLoader에 맵·플레이어·원격 객체·몬스터 조립을 요청합니다. 그 뒤 인게임 매니저의 초기화를 호출해 월드 참조가 필요한 시스템의 준비 시점을 맞춥니다."],
      ["수명 정리", "IsPersistent인 인스턴스만 DontDestroyOnLoad로 유지하고 중복 인스턴스는 제거합니다. 기존 인스턴스가 파괴될 때 등록 목록과 정적 참조를 해제해 새 씬에서 이전 참조를 사용하지 않게 합니다."],
      ["추가 시스템", startupImplementation.details[2][1]],
    ],
    diagram: startupImplementation.diagram,
  },
  {
    keywords: ["비제네릭 베이스", "공통 계약", "타입별 인스턴스", "타입 키 조회"],
    decisions: [
      ["공통 베이스", "SingletonBasest가 Priority·IsPersistent·Init 계약을 제공합니다. SingletonManager는 이 비제네릭 타입의 목록으로 서로 다른 종류의 매니저를 동일하게 관리합니다."],
      ["타입별 구현", "SingletonBase<T>는 공통 베이스를 상속하면서 T별 정적 인스턴스 접근, 기존 객체 검색·생성, 중복 제거와 파괴 시 해제를 맡습니다. 개별 매니저는 이 제네릭 베이스를 상속합니다."],
      ["등록과 조회", "등록 딕셔너리는 실제 Type을 키로 사용하고 공통 베이스를 값으로 보관합니다. 조회 시 요청한 매니저 타입으로 돌려주므로, 초기화는 공통 계약으로 처리하면서 사용 측의 타입별 접근은 유지합니다."],
    ],
    tradeoff: "서로 다른 싱글톤 스크립트를 공통 타입으로 관리하기 위해 SingletonBasest를 추가했지만, SingletonBase와 공통 책임이 분리되어 상속 구조가 복잡해졌습니다. 두 스크립트를 통합해 공통 책임과 역할을 하나의 베이스 구조로 정리하고 상속 계층을 보완하는 것이 개선 방향입니다.",
    diagram: {
      title: "싱글톤 공통 계약과 타입별 접근",
      direction: "TB", zoomable: true,
      groups: [
        { title: "Common Base", nodes: ["SingletonBasest", "SingletonBase"] },
        { title: "Concrete Managers", nodes: ["SingletonManager", "DataCenter", "NetworkClient", "SceneLoader"] },
      ],
      relations: [
        ["SingletonBase", "inheritance", "SingletonBasest", "제네릭 인스턴스 관리"],
        ...["SingletonManager", "DataCenter", "NetworkClient", "SceneLoader"].map((name) => [name, "inheritance", "SingletonBase"]),
        ["SingletonManager", "aggregation", "SingletonBasest", "공통 목록과 타입별 등록"],
      ],
    },
  },
  {
    keywords: ["월드 정리", "전투 리셋", "맵 소속", "좌표 적용"],
    decisions: [
      ["서버 소속", "맵 변경 요청에서 이전 맵의 세션을 제거하고 세션의 맵·위치를 바꾼 뒤 새 맵에 등록합니다. 입장 응답에 새 맵의 플레이어와 몬스터 정보를 구성합니다."],
      ["클라이언트 정리", "WorldLoader는 플레이어의 전투 상태와 이동을 리셋하고, 적 체력 UI를 정리합니다. 이전 맵을 제거하고 원격 플레이어·몬스터 등록 목록도 비운 뒤 새 목록을 조립합니다."],
      ["좌표 반영", "새 맵과 원격 객체를 구성한 후 로컬 플레이어를 스폰 좌표로 이동합니다. CharacterController를 잠시 끄고 위치를 반영한 뒤 다시 켜, 이동 컴포넌트가 이전 위치를 기준으로 좌표를 보정하지 않게 합니다."],
      ["표현 자원", mapCleanupDetail[1]],
    ],
    diagram: {
      title: "맵 전환 시 월드·전투·UI 정리 책임",
      direction: "TB", zoomable: true,
      groups: [
        { title: "Transition", nodes: ["PacketMethod", "WorldLoader"] },
        { title: "Cleanup Targets", nodes: ["Player", "CombatManager", "EnemyHpUIManager", "OtherPlayerManager", "EnemySpawner"] },
      ],
      relations: [
        ["PacketMethod", "dependency", "WorldLoader", "메인 스레드에서 월드 변경"],
        ["WorldLoader", "aggregation", "Player", "기존 로컬 플레이어 이동"],
        ["Player", "aggregation", "CombatManager", "전투 상태 접근"],
        ["WorldLoader", "dependency", "CombatManager", "타깃·공격 버퍼 리셋"],
        ["WorldLoader", "dependency", "EnemyHpUIManager", "표시 자원 정리"],
        ["WorldLoader", "dependency", "OtherPlayerManager", "이전 원격 객체 제거"],
        ["WorldLoader", "dependency", "EnemySpawner", "이전 몬스터 제거"],
      ],
    },
  },
  {
    keywords: ["Owner 검증", "원격 보간", "사망 요청 1회", "회전 보정"],
    decisions: [
      ["제어권 결정", "서버는 공격자를 몬스터의 Owner로 기록해 피해 응답에 전달합니다. 클라이언트의 EnemyNetworkSync는 로컬 사용자 ID와 Owner ID를 비교해 이동·공격 계산 여부를 결정합니다."],
      ["표현 분리", "소유자가 아닌 클라이언트는 받은 위치를 Lerp로, 바라보는 방향을 Slerp로 보간합니다. 몬스터 모델의 정면 축 차이는 Enemy가 제공하는 회전 보정값으로 적용합니다."],
      ["요청 검증", "서버의 이동·공격 처리기는 요청 세션이 현재 Owner인지 확인합니다. 사망 요청은 Owner가 지정되어 있으면 해당 사용자만 허용하고, 서버 맵에서 몬스터를 제거한 뒤 사망 확인 패킷을 전파합니다."],
      ["중복 방지", "클라이언트는 HP와 사망·요청 전송 플래그를 확인해 사망 요청을 한 번만 보냅니다. 서버에서 이미 제거된 인스턴스는 후속 요청에서 조회되지 않아 다시 제거하거나 확인 응답을 생성하지 않습니다."],
    ],
    tradeoff: "Owner 검증은 일부 몬스터 요청에만 적용되며 피해량과 일부 UserDBID는 클라이언트 값에 의존합니다. 세션 기준 사용자 식별·피해량 재검증과 서버 권위 판정을 추가하는 것이 개선 방향입니다.",
    diagram: {
      title: "서버의 몬스터 소유자 검증과 제거",
      direction: "TB", zoomable: true,
      groups: [
        { title: "Request", nodes: ["PacketMethod", "Session"] },
        { title: "Server World", nodes: ["MapDataManager", "MapData", "Enemy"] },
      ],
      relations: [
        ["PacketMethod", "dependency", "Session", "요청자의 사용자·맵 ID"],
        ["PacketMethod", "dependency", "MapDataManager", "현재 맵 조회"],
        ["MapDataManager", "aggregation", "MapData"],
        ["MapData", "aggregation", "Enemy", "인스턴스 목록"],
        ["PacketMethod", "dependency", "Enemy", "Owner 확인"],
        ["PacketMethod", "dependency", "MapData", "제거 후 같은 맵에 전파"],
      ],
    },
  },
  {
    keywords: ["증분 스폰", "인스턴스 ID", "지면 Raycast", "높이 보정"],
    decisions: [
      ["서버 보충", "맵은 최대 수량에서 현재 수량을 뺀 만큼만 생성하고 새로 만든 목록을 반환합니다. 맵 관리자는 그 목록의 인스턴스 ID·종류·좌표만 스폰 패킷으로 전달합니다. 주기 실행 구조는 Core Feature의 서버 타이머에서 설명합니다."],
      ["준비 전 보관", "로컬 플레이어가 아직 없으면 수신한 몬스터 정보를 DataCenter의 대기 큐에 보관합니다. 준비된 월드를 대상으로만 오브젝트를 생성해 로딩 중 참조 누락을 피합니다."],
      ["중복 필터", "WorldLoader는 EnemySpawner에 같은 인스턴스 ID가 등록되어 있는지 먼저 확인합니다. 이미 존재하거나 정의 테이블에 없는 몬스터 종류면 생성하지 않습니다."],
      ["지형 보정", "서버 좌표보다 위에서 Ground 레이어를 향해 아래로 Raycast합니다. 충돌 지점을 찾으면 y좌표만 지면 높이로 바꾸고 프리팹을 생성한 뒤 인스턴스 ID로 등록합니다."],
    ],
    tradeoff: "지면을 찾지 못하면 원래 높이를 사용하며 지형 충돌 판정은 클라이언트 Raycast에 의존합니다. Ground 레이어·스폰 반경 검증과 탐색 실패 시 재시도 정책을 추가하고 서버 좌표 검증을 보강하는 것이 개선 방향입니다.",
    diagram: {
      title: "수신된 몬스터의 중복 검사와 높이 보정",
      direction: "TB", zoomable: true,
      groups: [
        { title: "Spawn Entry", nodes: ["PacketMethod", "WorldLoader"] },
        { title: "Definition And Registry", nodes: ["DataCenter", "EnemySpawner"] },
        { title: "Unity World", nodes: ["Physics", "Enemy"] },
      ],
      relations: [
        ["PacketMethod", "dependency", "WorldLoader", "스폰 정보 반영"],
        ["WorldLoader", "dependency", "DataCenter", "대기 큐·몬스터 정의"],
        ["WorldLoader", "dependency", "EnemySpawner", "인스턴스 ID 중복 검사"],
        ["WorldLoader", "dependency", "Physics", "Ground Raycast"],
        ["WorldLoader", "dependency", "Enemy", "보정 좌표로 생성·초기화"],
        ["EnemySpawner", "aggregation", "Enemy", "ID별 등록"],
      ],
    },
  },
  {
    keywords: ["공통 전이", "개체별 Override", "키 클립", "표현 데이터"],
    decisions: [
      ["컨트롤러 구성", "AnimationContexter는 Animator의 기존 컨트롤러로 개체별 AnimatorOverrideController를 생성해 연결합니다. 공통 전이 구조는 유지하고 클립 교체만 해당 개체에 적용합니다."],
      ["표현 데이터", "AnimationSet은 대기·이동·공격·피격·원샷의 원본 키 클립과 대체 클립을 보관합니다. 일반·전투 여부나 기술 종류에 맞는 클립을 골라 같은 키 위치에 덮어씁니다."],
      ["실행 순서", "클립을 교체한 뒤 isMove Bool이나 toAttack·toDamaged Trigger를 설정합니다. 공격 종류에 따라 SkillSpeed도 함께 변경해 공통 공격 전이와 서로 다른 기술 속도를 연결합니다."],
      ["적용 범위", "상호작용은 isInteract와 상태 직접 재생, 사망은 isDie 파라미터로 처리합니다. 모든 동작을 Override로 대체하지 않고 기존 상태 호출을 사용하는 부분을 구분했습니다."],
    ],
    diagram: {
      title: "행동 판단과 Animator 클립 교체의 경계",
      direction: "TB", zoomable: true,
      groups: [
        { title: "Behaviour", nodes: ["PlayerStateContexter", "AnimationContexter"] },
        { title: "Clip Definition", nodes: ["AnimationSet"] },
        { title: "Unity Animation", nodes: ["Animator", "AnimatorOverrideController"] },
      ],
      relations: [
        ["PlayerStateContexter", "dependency", "AnimationContexter", "결정된 행동의 표현 요청"],
        ["AnimationContexter", "aggregation", "AnimationSet", "키·대체 클립 참조"],
        ["AnimationContexter", "dependency", "AnimatorOverrideController", "개체별 생성·클립 교체"],
        ["AnimationContexter", "dependency", "Animator", "파라미터·재생 속도"],
        ["Animator", "aggregation", "AnimatorOverrideController", "runtime controller"],
      ],
    },
  },
  {
    keywords: ["맵별 보정값", "변경 이벤트", "초기 재동기화", "카메라 추적"],
    decisions: [
      ["묶음 정의", "MapData에 맵 프리팹과 미니맵 이미지·위치·회전·스케일을 함께 저장합니다. 맵마다 다른 이미지 기준을 월드 좌표에 맞추는 보정값으로 관리합니다."],
      ["맵 변경", "WorldLoader는 맵 프리팹을 생성할 때 UIEvents로 이미지와 모든 보정값을 전달합니다. DisplayUIManager가 SpriteRenderer의 이미지와 로컬 위치·회전·스케일을 함께 적용합니다."],
      ["초기 동기화", "HUD의 Start에서는 현재 로그인 맵 ID로 DataCenter의 맵 테이블을 조회하고 같은 적용 함수를 호출합니다. 이벤트보다 UI 준비가 늦더라도 현재 맵 표시를 다시 맞춥니다."],
      ["플레이어 추적", minimapDetail[1]],
    ],
    tradeoff: "맵 이미지와 플레이어 위치를 표시하며 이미지별 보정값은 수동으로 설정합니다. 맵 변경 시 보정값 검증과 캘리브레이션을 자동화하고, 표시 대상이 늘면 서버 기반 가시성 정보와 연결하는 것이 개선 방향입니다.",
    diagram: {
      title: "미니맵 보정 데이터와 변경·초기 동기화",
      direction: "TB", zoomable: true,
      groups: [
        { title: "Map Definition", nodes: ["DataCenter", "MapData", "WorldLoader"] },
        { title: "UI Boundary", nodes: ["UIEvents", "DisplayUIManager"] },
        { title: "Presentation", nodes: ["SpriteRenderer", "Player"] },
      ],
      relations: [
        ["DataCenter", "aggregation", "MapData", "맵 테이블"],
        ["WorldLoader", "dependency", "DataCenter", "새 맵 정의 조회"],
        ["WorldLoader", "event", "UIEvents", "이미지·보정값 발행"],
        ["UIEvents", "event", "DisplayUIManager", "맵 변경 구독"],
        ["DisplayUIManager", "dependency", "DataCenter", "Start에서 현재 맵 재조회"],
        ["DisplayUIManager", "dependency", "SpriteRenderer", "이미지와 Transform 적용"],
        ["DisplayUIManager", "dependency", "Player", "LateUpdate 카메라 추적"],
      ],
    },
  },
].map((implementation, index) => {
  const item = everwindProject.troubleshooting[index];
  return {
    ...implementation,
    title: item.title,
    intent: item.summary,
    problem: item.problem,
    result: item.solution,
    problemLabel: "문제 상황",
    resultLabel: "해결 방안",
  };
});
const everwindOtherFeatureKeywords = {
  "Unity 메인 스레드와 지연 데이터 조립": ["메인 스레드 큐", "DataCenter", "지연 조립", "씬 수명주기"],
  "패킷 라우팅과 DB 접근 경계": ["Packet ID Routing", "PacketMethod", "Queries", "Prepared Statement"],
  "맵·몬스터 스폰 기준": ["MapInfo", "Monster", "MapData", "스폰 기준"],
};
everwindProject.otherFeatures = everwindDesignDocument.technicalDocs.flatMap((documentItem) => (
  documentItem.features.map((feature) => ({
    ...feature,
    domain: documentItem.label,
    keywords: feature.emphasis || everwindOtherFeatureKeywords[feature.title] || [],
  }))
));
everwindDesignDocument.architectureOnly = true;
everwindDesignDocument.buttonLabel = "시스템 아키텍처";
everwindDesignDocument.modalLabel = "EVERWIND / SYSTEM ARCHITECTURE";
everwindDesignDocument.modalTitle = "시스템 아키텍처";
everwindDesignDocument.kicker = "EVERWIND / SYSTEM ARCHITECTURE";
everwindDesignDocument.title = "Client·Server·Database를 연결하는 전체 시스템 구조";
everwindDesignDocument.summary = "개별 기능 구현은 프로젝트 상세보기의 Core Features와 Other Functions에서 확인할 수 있습니다.";
everwindDesignDocument.keywords = [];
everwindDesignDocument.technicalDocs.forEach((documentItem) => { documentItem.keywords = []; });
clientDocument.architectureDetails = [];
everwindDesignDocument.diagram = {
  title: "EVERWIND 전체 시스템 데이터 흐름",
  direction: "LR",
  routing: "elk",
  edgeStyle: "linear",
  zoomable: true,
  dataFlowLayout: {
    positions: {
      NetworkClient: [1, 0],
      ClientPacketMethod: [2, 0],
      UnityMainThreadDispatcher: [3, 0],
      Session: [5, 0],
      IOCPServer: [6, 0],
      ServerPacketMethod: [7, 0],
      MapDataManager: [8, 0],
      Queries: [7, 1],
      DBManager: [7, 2.4],
      MariaDB: [8, 2.4],
      Player: [0, 0],
      OtherPlayer: [3, 1]
    },
    transmitter: "Player",
    receiver: "UnityMainThreadDispatcher",
    processor: "MapDataManager",
    returnTarget: "OtherPlayer",
    serverBesideClient: true
  },
  groups: [
    {
      title: "Unity Client",
      nodes: ["Player", "NetworkClient", "ClientPacketMethod", "UnityMainThreadDispatcher", "OtherPlayer"]
    },
    {
      title: "C++ IOCP Server",
      nodes: ["Session", "IOCPServer", "ServerPacketMethod", "MapDataManager", "Queries"]
    },
    {
      title: "Database",
      nodes: ["DBManager", "MariaDB"]
    }
  ],
  relations: [
    ["Player", "data", "NetworkClient", "플레이어 이동 요청"],
    ["NetworkClient", "exchange", "Session", "TCP 요청 / 응답·이벤트"],
    ["NetworkClient", "data", "ClientPacketMethod", "수신 패킷 해석"],
    ["ClientPacketMethod", "data", "UnityMainThreadDispatcher", "메인 스레드 전달"],
    ["UnityMainThreadDispatcher", "data", "OtherPlayer", "큐에서 원격 위치 반영"],
    ["Session", "data", "IOCPServer", "수신 완료"],
    ["IOCPServer", "data", "ServerPacketMethod", "패킷 분배"],
    ["ServerPacketMethod", "data", "Session", "로그인·조회 응답"],
    ["ServerPacketMethod", "exchange", "Queries", "조회·저장 / 조회 결과"],
    ["Queries", "exchange", "DBManager", "SQL 실행 / 결과"],
    ["DBManager", "exchange", "MariaDB", "데이터 읽기·쓰기"],
    ["ServerPacketMethod", "data", "MapDataManager", "맵 상태 처리"],
    ["MapDataManager", "data", "Session", "같은 맵에 결과 중계"]
  ]
};
everwindProject.architectureOverview = {
  title: "전체 시스템 흐름과 책임 경계",
  flow: [...everwindDesignDocument.systemFlow],
  diagram: everwindDesignDocument.diagram,
};
everwindDesignDocument.systemFlow = [];
everwindDesignDocument.diagram = null;
everwindProject.designDocument = everwindDesignDocument;

projects["project-everwind-ai"].designDocument = {
  architectureOnly: true,
  buttonLabel: "시스템 아키텍처",
  modalTitle: "시스템 아키텍처",
  kicker: "EVERWIND REVISED EDITION / SYSTEM ARCHITECTURE",
  title: "Client·Server·Database를 연결하는 전체 시스템 구조",
  summary: "Unity가 플레이어의 행동을 요청하면 C++ 서버가 맵과 게임 규칙에 따라 결과를 확정합니다. 서버는 공통 규칙과 배치를 파일에서 읽고, 계정별 진행 상황은 MariaDB에 저장합니다.",
  technicalDocs: [
    {
      id: "client",
      label: "CLIENT",
      title: "Unity 클라이언트 시스템 아키텍처",
      summary: "NetworkClient가 받은 패킷을 PacketMethod가 해석하고 메인 스레드로 전달합니다. ContainerInMap은 맵 스냅샷과 Addressables 에셋을 준비하고, WorldLoader는 씬을 전환해 개체를 생성합니다. 플레이 중에는 개체별 송수신기가 서버의 확정 상태를 반영하고 PlayEvents가 UI에 변화를 알립니다.",
      architectureTitle: "네트워크 수신과 월드 구성, 개체별 상태 반영",
      diagram: revisedUml("Unity 클라이언트 모듈 관계 UML", `
        NetworkClient ..> PacketMethod : 패킷 해석
        PacketMethod ..> UnityMainThreadDispatcher : 메인 스레드 등록
        PacketMethod ..> ContainerInMap : 맵 메시지 전달
        ContainerInMap ..> Addressables : 에셋 로드
        ContainerInMap --> WorldLoader : 월드 생성
        WorldLoader --> ServerTransmitterManager : 개체 등록
        PacketMethod ..> GameplayIntegration : 플레이 결과 적용
        GameplayIntegration ..> PlayEvents : UI 이벤트
        GameplayIntegration --> ServerTransmitterManager : 상태 전달
        ServerTransmitterManager *-- PlayerProgression : 성장 상태
        ServerTransmitterManager o-- ServerTransmitter : 개체별 조회
        ServerTransmitter <|-- AliveServerTransmitter
        ServerTransmitter <|-- ResourceServerTransmitter
        AliveServerTransmitter *-- AlivePresentation : 동작 표현
        AliveServerTransmitter <|-- PlayerServerTransmitter
        AliveServerTransmitter <|-- MonsterServerTransmitter
        AliveServerTransmitter <|-- OtherPlayerServerTransmitter
        PlayerServerTransmitter --> PlayerActionController : 행동 제어
        PlayerActionController --> MovementMotor : 예측 이동`, "TB"),
    },
    {
      id: "server",
      label: "SERVER",
      title: "C++ IOCP 서버 시스템 아키텍처",
      summary: "ServerApplication이 접속 처리와 월드 초기화를 맡습니다. PacketMethod가 패킷 형식을 확인한 뒤 게임 요청을 MapManager의 작업 큐에 넣습니다. GameplayProcessor는 게임 스레드에서 현재 맵 상태를 검사하고 결과를 확정합니다. Session은 각 플레이어에게 보낼 응답과 맵에 전파할 이벤트를 송신합니다.",
      architectureTitle: "접속 관리와 게임 스레드의 책임 분리",
      diagram: revisedUml("서버의 세션·월드·데이터 소유 관계 UML", `
        ServerApplication *-- IOCPServer : 네트워크
        ServerApplication *-- SessionManager : 접속 관리
        SessionManager o-- Session : 세션 관리
        Session --> IOCPServer : 수신 프레임 전달
        IOCPServer ..> PacketMethod : 등록된 콜백
        ServerApplication *-- PacketMethod : 패킷 분배
        PacketMethod --> Queries : 계정 조회와 저장
        Queries --> DBManager : DB 연결 사용
        PacketMethod --> MapManager : 게임 요청 등록
        ServerApplication *-- MapManager : 월드 관리
        ServerApplication ..> GameDataFile : 서버 파일 로드
        GameDataFile ..> GameDataHub : 공통 정의 생성
        MapManager *-- GameDataHub : 게임 규칙
        MapManager *-- GameplayProcessor : 요청과 갱신 처리
        GameplayProcessor ..> Validation : 요청 검사
        MapManager *-- Map : 맵 목록
        Map o-- Actor : 맵 내 개체
        Actor <|-- Player
        Actor <|-- Monster
        Actor <|-- Resource
        Actor <|-- StaticLevel`, "TB"),
    },
    {
      id: "database",
      label: "DATABASE",
      title: "MariaDB 계정과 캐릭터 진행 데이터",
      summary: "UserAccount의 UserID를 기준으로 캐릭터 상태, 인벤토리, 스킬 랭크와 퀘스트 진행도를 불러옵니다. MapInfo에는 캐릭터 위치가 참조하는 맵 ID를 등록합니다. 아이템·스킬·퀘스트 정의는 GameData.ewdata에서, 지형과 스폰 배치는 MapData에서 읽습니다.",
      architectureTitle: "계정별 저장 테이블과 참조 관계",
      diagram: {
        kind: "er",
        title: "게임 서버가 사용하는 테이블 ERD · 실선은 외래 키, 점선은 코드에서 조회하는 관계",
        routing: "elk",
        edgeStyle: "linear",
        zoomable: true,
        source: `erDiagram
          direction LR
          UserAccount {
            varchar UserID PK
            varchar Password
            datetime CreatedAt
          }
          UserInfo {
            varchar UserID PK, FK
            int MapId FK
            float PosX
            float PosY
            float PosZ
            float MaxHP
            float HP
            int DefencePower
            int AttackPower
            float Speed
            int TutorialStep
            int GrowthLevel
            int GrowthExperience
            int SkillPoints
            int StatPoints
            int AttackRank
            int DefenceRank
            int MoveSpeedRank
            int CharacterClass
          }
          MapInfo {
            int MapId PK
          }
          Inventory {
            bigint InstanceID PK
            varchar UserID FK
            varchar ItemID
            int Amount
            int SlotIndex
            tinyint IsEquipped
          }
          UserSkillRank {
            varchar UserID PK
            int SkillID PK
            int SkillRank
          }
          UserQuest {
            varchar UserID PK, FK
            int QuestId PK
            tinyint IsCompleted
            tinyint RewardClaimed
          }
          UserQuestProgress {
            varchar UserID PK, FK
            int QuestId PK, FK
            int ConditionIndex PK
            int CurrentCount
          }
          UserAccount ||--o| UserInfo : "캐릭터 상태"
          UserInfo }o--|| MapInfo : "현재 맵"
          UserAccount ||--o{ Inventory : "보유 아이템"
          UserAccount ||..o{ UserSkillRank : "UserID로 조회"
          UserAccount ||--o{ UserQuest : "퀘스트 상태"
          UserQuest ||--o{ UserQuestProgress : "조건별 진행도"`,
      },
    },
  ],
};

const littleSurvivalProject = projects["project-2"];
const littleSurvivalDesignDocument = {
  standalonePage: false,
  kicker: "LITTLE SURVIVAL PLANET 상세 기술 설계",
  title: "검증 가능한 개인 기여와 공동 작업의 구현 구조",
  summary: "Git 기여 기록으로 확인되는 tlsalstj7743의 개인 구현과 협업 구조 위에 추가한 개선만 정리했습니다. Core Feature의 구현은 ‘상세 구현 설명’, 문제 해결 과정은 ‘상세 해결 설명’에서 확인할 수 있습니다.",
  keywords: ["아이템 조합", "상호작용 판정", "행동 잠금", "대상 제외", "랜덤 스폰", "표현 동기화"],
  systemFlow: ["Item Pair", "Interaction Rule", "Action Lock", "Spawn Validation", "Visual Sync"],
  coreFeatures: [
    {
      title: "아이템 조합 규칙과 상호작용 판정",
      intent: "직접 구현한 Comparer와 CraftManager로 현재 아이템·대상 조합과 제작 레시피를 판정한다.",
      keywords: ["Comparer", "IInteractable", "RecipeItemTypeComparer", "기능 해금"],
      problemEmphasis: ["낚시·요리·불 피우기·벌목·수리·제작", "입력과 오브젝트", "같은 조합", "새 행동", "기존 규칙"],
      resultEmphasis: ["상호작용 가능 여부", "제작 실행", "아이템·대상 규칙", "재료 순서와 관계없이", "레시피"],
      problem: "낚시·요리·불 피우기·벌목·수리·제작의 조건이 입력과 오브젝트마다 흩어지면 같은 조합이 서로 다르게 판단되고 새 행동을 추가할 때 기존 규칙을 함께 수정하게 됩니다.",
      decisions: [
        ["대상과 보유 아이템", "Player는 전방 후보와 PlayerInventory의 현재 아이템을 Comparer에 전달해 가능한 행동 메시지를 계산합니다."],
        ["역할 기반 판정", "Comparer는 ItemType과 IInteractable 구현 대상의 역할을 함께 확인해 Cook·Fishing·Burning·Logging·Repair·Craft 중 하나를 선택합니다."],
        ["순서 독립 레시피", "CraftManager는 RecipeItemTypeComparer를 사용하는 튜플 Dictionary로 재료 순서가 바뀌어도 같은 제작 함수를 찾습니다."],
        ["결과 연결", "제작 함수가 성공하면 사용한 재료를 정리하고 낚시·도끼 기능 해금 또는 양동이 생성으로 연결합니다."],
      ],
      result: "상호작용 가능 여부와 실제 제작 실행이 같은 아이템·대상 규칙을 사용하고, 재료 순서와 관계없이 레시피를 조회합니다.",
      diagram: {
        title: "아이템·대상 판정과 제작 결과 연결",
        zoomable: true,
        groups: [
          { title: "Player Boundary", nodes: ["Player", "PlayerInventory", "Comparer"] },
          { title: "Interaction Rule", nodes: ["IInteractable", "CraftManager", "RecipeItemTypeComparer"] },
          { title: "World Objects", nodes: ["Pond", "Campfire", "Tree", "Rocket", "Item"] },
          { title: "Presentation", nodes: ["InventoryUI", "SystemMessageUI"] },
        ],
        relations: [
          ["Player", "composition", "PlayerInventory", "현재 아이템"],
          ["Player", "dependency", "Comparer", "가능 행동 조회"],
          ["Player", "dependency", "IInteractable", "X 입력 실행"],
          ["Comparer", "dependency", "CraftManager", "레시피 존재 확인"],
          ["CraftManager", "aggregation", "RecipeItemTypeComparer", "순서 독립 키 비교"],
          ...["Pond", "Campfire", "Tree", "Rocket"].map((node) => [node, "implementation", "IInteractable"]),
          ["CraftManager", "event", "InventoryUI", "도구 해금"],
          ["Player", "event", "SystemMessageUI", "가능 행동 안내"],
        ],
      },
    },
    {
      title: "협업 상태 구조의 행동 잠금 확장",
      intent: "협업자가 만든 상태 구조에 일부 시간 행동의 전환 잠금과 입력 제한을 추가한다.",
      keywords: ["협업 기반", "isStateLocked", "이동 제한", "입력 경계"],
      problemEmphasis: ["벌목·섭취·요리·수리", "다른 상태", "입력", "처리 순서", "대상 참조"],
      resultEmphasis: ["잠금을 적용한 행동", "상태 전환", "일부 입력", "공통 정책"],
      problem: "벌목·섭취·요리·수리처럼 시간이 필요한 행동 중 다른 상태나 입력이 끼어들면 처리 순서와 대상 참조가 흔들릴 수 있습니다.",
      decisions: [
        ["협업 기반", "IState와 PlayerStateMachine, 이동·낚시·요리 상태의 기초 구조는 협업자가 구현했습니다."],
        ["잠금 추가", "벌목·섭취·요리·수리 상태에 isStateLocked를 적용해 실행 중 다른 상태 전환을 제한했습니다."],
        ["입력 제한", "잠금 중 이동·줍기·버리기 입력을 제한하고 완료 처리 뒤 잠금을 해제하도록 연결했습니다."],
        ["적용 범위", "낚시는 별도 이동 제한을 사용하고 X·C 입력에는 공통 잠금 검사가 없어 전체 입력 차단으로 설명하지 않습니다."],
      ],
      result: "잠금을 적용한 행동에서는 실행 중 상태 전환과 일부 입력이 제한됩니다. 모든 행동과 입력 경로를 포괄하는 공통 정책은 아닙니다.",
      tradeoff: "FishingState와 X·C 입력 경로는 같은 잠금 규칙을 사용하지 않습니다. 시간 행동의 잠금·완료·취소 계약과 입력 검사를 공통화하는 것이 개선 방향입니다.",
      diagram: {
        title: "플레이어 행동 상태와 잠금 경계",
        zoomable: true,
        groups: [
          { title: "Context", nodes: ["Player", "PlayerStateMachine"] },
          { title: "State Contract", nodes: ["IState"] },
          { title: "Collaborator Base", nodes: ["IdleState", "MoveState", "FishingState", "CookingState"] },
          { title: "Lock Extension", nodes: ["LoggingState", "EatingState", "RepairState"] },
          { title: "Item State", nodes: ["PlayerInventory"] },
        ],
        relations: [
          ["Player", "composition", "PlayerStateMachine", "현재 행동 갱신"],
          ["PlayerStateMachine", "aggregation", "IState", "상태 교체·잠금"],
          ...["IdleState", "MoveState", "FishingState", "LoggingState", "EatingState", "CookingState", "RepairState"]
            .map((node) => [node, "implementation", "IState"]),
          ["EatingState", "dependency", "PlayerInventory", "소비 아이템 제거"],
        ],
      },
    },
    {
      title: "검증 기반 랜덤 자원 스폰",
      intent: "지면·겹침·거리 가중치를 통과한 후보에서 자원 위치를 선택한다.",
      keywords: ["Raycast", "CheckSphere", "가중 랜덤", "스폰 간격"],
      problemEmphasis: ["x·z 무작위 좌표", "공중", "지형 밖", "다른 아이템과 겹친", "로켓과의 거리", "수집 난이도"],
      resultEmphasis: ["유효한 후보", "지정 지면", "간격 조건", "가중 랜덤"],
      problem: "x·z 무작위 좌표에 바로 생성하면 자원이 공중·지형 밖·다른 아이템과 겹친 곳에 놓이고, 로켓과의 거리에 따라 수집 난이도가 크게 흔들릴 수 있습니다.",
      decisions: [
        ["후보 생성", "SpawnManager는 BoxCollider 범위 안에서 여러 무작위 후보를 만들고 위에서 아래로 Raycast해 지정된 groundCollider에 닿은 지점만 남깁니다."],
        ["간격 검증", "Physics.CheckSphere로 기존 아이템 주변 후보를 제외해 줍기 판정과 시각적 겹침을 줄입니다."],
        ["아이템별 가중치", "Item의 GetSpawnWeight 계약을 Iron과 Plant가 재정의해 로켓과의 거리에 따른 후보 가중치를 제공합니다."],
        ["시간에 따른 공급", "후보 가중치 누적으로 위치를 선택하고 생성 횟수에 따라 철·식물의 스폰 간격을 늘립니다."],
      ],
      result: "유효한 후보가 있을 때 지정 지면과 간격 조건을 통과한 위치를 가중 랜덤으로 선택합니다.",
      tradeoff: "유효 후보가 없으면 해당 생성 주기가 취소되며 재시도와 최소 공급량이 보장되지 않습니다. 단계별 재시도 정책과 최소 공급량 보장을 추가하는 것이 개선 방향입니다.",
      diagram: {
        title: "검증 후보와 가중 랜덤 스폰",
        zoomable: true,
        groups: [
          { title: "Spawner", nodes: ["SpawnManager", "SpawnCandidate"] },
          { title: "Validation", nodes: ["BoxCollider", "MeshCollider", "Physics"] },
          { title: "Spawn Policy", nodes: ["Item", "Iron", "Plant"] },
          { title: "World Reference", nodes: ["Rocket"] },
        ],
        relations: [
          ["SpawnManager", "aggregation", "SpawnCandidate", "위치·가중치 후보"],
          ["SpawnManager", "dependency", "BoxCollider", "생성 범위"],
          ["SpawnManager", "dependency", "MeshCollider", "지면 일치"],
          ["SpawnManager", "dependency", "Physics", "Raycast·CheckSphere"],
          ["SpawnManager", "dependency", "Item", "가중치 요청"],
          ["Iron", "inheritance", "Item", "거리 가중치"],
          ["Plant", "inheritance", "Item", "거리 가중치"],
          ["Iron", "dependency", "Rocket", "거리 계산"],
          ["Plant", "dependency", "Rocket", "거리 계산"],
        ],
      },
    },
  ],
  technicalDocs: [
    {
      id: "personal-implementation",
      label: "PERSONAL IMPLEMENTATION",
      title: "개인 구현으로 확인되는 핵심 시스템",
      summary: "아이템 조합 규칙과 랜덤 자원 스폰처럼 tlsalstj7743의 최초 구현 또는 핵심 변경이 확인되는 범위입니다.",
      keywords: ["Comparer", "CraftManager", "RecipeItemTypeComparer", "SpawnManager"],
      architectureTitle: "개인 구현 책임 지도",
      notes: [
        ["기여 기준", "Comparer·CraftManager의 최초 구현과 순서 독립 레시피 비교, SpawnManager의 후보 검증·가중치 처리가 커밋 기록에서 확인됩니다."],
      ],
      tradeoff: "아이템과 Player의 기본 구조는 협업자 구현을 사용합니다. 이 문서는 해당 기반 위에서 직접 추가한 판정·제작·스폰 책임만 개인 범위로 표시합니다.",
      features: [
        {
          title: "아이템 조합과 순서 독립 레시피",
          summary: "현재 아이템과 대상 역할을 판정하고 재료 순서와 무관하게 제작 함수를 조회합니다.",
          emphasis: ["Comparer", "CraftManager", "순서 독립", "동일한 해시"],
          details: [
            ["상호작용 판정", "Comparer가 현재 아이템과 IInteractable 대상의 역할을 조합해 가능한 행동을 반환합니다."],
            ["레시피 저장", "CraftManager가 두 ItemType을 튜플 키로 사용해 제작 함수를 조회합니다."],
            ["순서 독립", "RecipeItemTypeComparer가 (A, B)와 (B, A)를 같은 조합과 해시로 처리합니다."],
          ],
          tradeoff: "레시피는 두 재료와 코드 함수에 고정되어 있습니다. 재료 수가 늘면 정렬된 재료 집합과 데이터 정의로 확장할 필요가 있습니다.",
          diagram: {
            title: "아이템 조합에서 제작 함수 조회까지",
            groups: [
              { title: "Input", nodes: ["PlayerInventory", "TargetObject"] },
              { title: "Rule", nodes: ["Comparer", "CraftManager", "RecipeItemTypeComparer"] },
              { title: "Result", nodes: ["UnlockFishing", "UnlockAxe", "CraftBucket"] },
            ],
            relations: [
              ["PlayerInventory", "data", "Comparer", "현재 아이템"],
              ["TargetObject", "data", "Comparer", "대상 역할"],
              ["Comparer", "dependency", "CraftManager", "레시피 조회"],
              ["CraftManager", "aggregation", "RecipeItemTypeComparer", "대칭 비교"],
              ...["UnlockFishing", "UnlockAxe", "CraftBucket"].map((node) => ["CraftManager", "dependency", node]),
            ],
          },
        },
        {
          title: "지면·겹침·가중치 기반 자원 후보 선택",
          summary: "무작위 후보를 지면과 겹침으로 검증하고 거리 가중치에 따라 생성 위치를 선택합니다.",
          emphasis: ["Raycast", "CheckSphere", "거리 가중치", "유효 후보"],
          details: [
            ["지면 확인", "BoxCollider 범위의 후보를 아래 방향 Raycast해 지정 groundCollider에 닿은 위치만 남깁니다."],
            ["겹침 확인", "Physics.CheckSphere로 기존 아이템 주변 후보를 제외합니다."],
            ["가중 선택", "Iron과 Plant가 로켓 거리에 따른 가중치를 제공하고 SpawnManager가 누적 가중치로 후보를 선택합니다."],
          ],
          tradeoff: "유효 후보가 없으면 생성이 취소되며 재시도와 최소 공급량은 보장되지 않습니다.",
          diagram: {
            title: "랜덤 좌표에서 유효 스폰 후보까지",
            groups: [
              { title: "Sampling", nodes: ["SpawnManager", "BoxCollider"] },
              { title: "Validation", nodes: ["Raycast", "GroundCollider", "CheckSphere"] },
              { title: "Weight", nodes: ["Iron", "Plant", "Rocket"] },
            ],
            relations: [
              ["SpawnManager", "dependency", "BoxCollider", "후보 생성"],
              ["SpawnManager", "dependency", "Raycast", "지면 확인"],
              ["Raycast", "dependency", "GroundCollider"],
              ["SpawnManager", "dependency", "CheckSphere", "간격 확인"],
              ["Iron", "dependency", "Rocket", "거리 가중치"],
              ["Plant", "dependency", "Rocket", "거리 가중치"],
            ],
          },
        },
      ],
      diagram: {
        title: "개인 구현 시스템 책임 지도",
        zoomable: true,
        groups: [
          { title: "Interaction", nodes: ["Comparer", "CraftManager", "RecipeItemTypeComparer"] },
          { title: "World Spawn", nodes: ["SpawnManager", "Raycast", "CheckSphere"] },
          { title: "Spawn Policy", nodes: ["Item", "Iron", "Plant"] },
        ],
        relations: [
          ["Comparer", "dependency", "CraftManager", "제작 가능 조회"],
          ["CraftManager", "aggregation", "RecipeItemTypeComparer", "순서 독립 키"],
          ["SpawnManager", "dependency", "Raycast", "지면 확인"],
          ["SpawnManager", "dependency", "CheckSphere", "겹침 확인"],
          ...["Iron", "Plant"].map((node) => [node, "inheritance", "Item"]),
          ["SpawnManager", "dependency", "Item", "가중치 조회"],
        ],
      },
    },
    {
      id: "collaborative-extension",
      label: "COLLABORATIVE EXTENSION",
      title: "협업자가 만든 기반 구조에 추가한 개선",
      summary: "행동 상태와 전방 후보 탐색의 기초 구현은 협업자 작업이며, 그 위에 잠금 규칙과 자기 아이템 제외 조건을 추가했습니다.",
      keywords: ["PlayerStateMachine", "isStateLocked", "전방 후보 탐색", "자기 아이템 제외"],
      architectureTitle: "협업 기반과 추가 기여의 경계",
      notes: [
        ["구분 기준", "IState·PlayerStateMachine과 전방 45도 후보 탐색은 협업자 구현, 상태 잠금과 현재 아이템·자식 제외는 tlsalstj7743의 추가 기여입니다."],
      ],
      tradeoff: "Git 기록만으로 페어 프로그래밍과 오프라인 논의를 모두 구분할 수는 없습니다. 이 문서는 확인 가능한 코드 변경을 기준으로 역할을 나눕니다.",
      features: [
        {
          title: "기존 상태 구조에 추가한 행동 잠금",
          summary: "일부 시간 행동에 상태 전환 잠금과 이동·줍기 입력 제한을 추가했습니다.",
          emphasis: ["협업자 기반", "isStateLocked", "벌목·섭취·요리·수리", "적용 범위"],
          details: [
            ["기반 구조", "IState와 PlayerStateMachine, 이동·낚시·요리 상태의 기초 구현은 협업자 작업입니다."],
            ["추가 작업", "벌목·섭취·요리·수리 상태에 isStateLocked를 적용하고 잠금 중 이동·줍기·버리기 입력을 제한했습니다."],
            ["적용 한계", "낚시는 별도 이동 제한을 사용하며 X·C 입력에는 공통 잠금 검사가 없습니다."],
          ],
          tradeoff: "시간 행동 전체에 같은 잠금·완료·취소 계약을 적용하고 모든 입력 진입점에서 이를 검사하도록 보완할 필요가 있습니다.",
          diagram: {
            title: "기존 상태 구조와 잠금 확장 범위",
            groups: [
              { title: "Collaborator Base", nodes: ["IState", "PlayerStateMachine", "FishingState"] },
              { title: "Lock Extension", nodes: ["LoggingState", "EatingState", "CookingState", "RepairState"] },
              { title: "Input", nodes: ["Player"] },
            ],
            relations: [
              ["Player", "composition", "PlayerStateMachine"],
              ["PlayerStateMachine", "aggregation", "IState"],
              ...["FishingState", "LoggingState", "EatingState", "CookingState", "RepairState"].map((node) => [node, "implementation", "IState"]),
              ["PlayerStateMachine", "dependency", "LoggingState", "잠금 확인"],
              ["PlayerStateMachine", "dependency", "RepairState", "잠금 확인"],
            ],
          },
        },
        {
          title: "전방 탐색에 추가한 자기 아이템 제외",
          summary: "협업자의 45도 후보 탐색에 현재 보유 아이템과 Player 자식 제외 조건을 추가했습니다.",
          emphasis: ["협업자 탐색", "현재 아이템", "Player 자식", "Comparer 재검사"],
          details: [
            ["기반 탐색", "단일 Raycast를 전방 45도 후보 탐색으로 바꾼 구현은 협업자 작업입니다."],
            ["후보 제외", "현재 들고 있는 아이템과 Player 자식 Transform을 탐색 후보에서 제외했습니다."],
            ["판정 방어", "Comparer에서도 대상이 현재 아이템인지 다시 확인해 자기 조합을 차단했습니다."],
          ],
          diagram: {
            title: "전방 후보 탐색과 자기 아이템 제외",
            groups: [
              { title: "Collaborator Search", nodes: ["Player", "ItemLayer", "AngleFilter", "DistanceFilter"] },
              { title: "Personal Guard", nodes: ["PlayerInventory", "HeldItemGuard", "ChildGuard", "Comparer"] },
              { title: "Result", nodes: ["TargetObject"] },
            ],
            relations: [
              ["Player", "dependency", "ItemLayer", "후보 수집"],
              ["ItemLayer", "dependency", "AngleFilter"],
              ["AngleFilter", "dependency", "DistanceFilter"],
              ["PlayerInventory", "dependency", "HeldItemGuard"],
              ["HeldItemGuard", "dependency", "ChildGuard"],
              ["ChildGuard", "dependency", "TargetObject", "후보 통과"],
              ["Comparer", "dependency", "HeldItemGuard", "제작 재검사"],
            ],
          },
        },
      ],
      diagram: {
        title: "협업 기반과 추가 개선 책임 지도",
        zoomable: true,
        groups: [
          { title: "Collaborator Base", nodes: ["IState", "PlayerStateMachine", "ForwardCandidateSearch"] },
          { title: "Personal Extension", nodes: ["StateLock", "HeldItemGuard", "ChildGuard", "ComparerGuard"] },
          { title: "Runtime", nodes: ["Player", "TimedAction", "TargetObject"] },
        ],
        relations: [
          ["Player", "composition", "PlayerStateMachine"],
          ["PlayerStateMachine", "aggregation", "IState"],
          ["StateLock", "dependency", "PlayerStateMachine", "전환 제한"],
          ["ForwardCandidateSearch", "dependency", "TargetObject", "후보 선택"],
          ["HeldItemGuard", "dependency", "ForwardCandidateSearch", "현재 아이템 제외"],
          ["ChildGuard", "dependency", "ForwardCandidateSearch", "자식 제외"],
          ["ComparerGuard", "dependency", "HeldItemGuard", "제작 재검사"],
        ],
      },
    },
    {
      id: "visual-contribution",
      label: "VISUAL CONTRIBUTION",
      title: "HUD 수치와 양동이 표현 개선",
      summary: "직접 구현한 FigureUI와 양동이 상태·월드·인벤토리 표현의 연결을 정리했습니다.",
      keywords: ["FigureUI", "fillAmount", "Bucket", "MeshRenderer", "InventoryUI"],
      architectureTitle: "시각 표현 기여 구조",
      notes: [
        ["기여 범위", "FigureUI 최초 구현과 양동이의 상태·스프라이트·머티리얼 갱신은 개인 기여로 확인됩니다."],
      ],
      tradeoff: "InventoryUI의 최초 구현은 협업자 작업입니다. 양동이 아이콘 갱신을 연결한 부분만 개인 기여로 표시합니다.",
      features: [
        {
          title: "생존 수치 HUD 표시",
          summary: "FigureUI에서 플레이어·모닥불·로켓 수치를 fillAmount로 표시합니다.",
          details: [
            ["수치 HUD", "FigureUI가 플레이어·불·로켓의 현재/최대 비율을 Image.fillAmount에 반영합니다."],
            ["표현 범위", "게임 규칙을 변경하지 않고 GameManager의 현재 수치를 읽어 HUD 이미지 비율로 변환합니다."],
          ],
          tradeoff: "매 프레임 전체 수치바를 갱신하므로 값 변경 이벤트 방식으로 바꾸면 불필요한 UI 갱신을 줄일 수 있습니다.",
          diagram: {
            title: "게임 수치의 HUD 반영",
            groups: [
              { title: "State", nodes: ["GameManager", "PlayerValue", "FireValue", "RocketValue"] },
              { title: "Personal UI", nodes: ["FigureUI", "HealthBar", "FireBar", "RocketBar"] },
            ],
            relations: [
              ["FigureUI", "dependency", "GameManager", "현재·최대 수치"],
              ["FigureUI", "dependency", "HealthBar", "fillAmount"],
              ["FigureUI", "dependency", "FireBar", "fillAmount"],
              ["FigureUI", "dependency", "RocketBar", "fillAmount"],
            ],
          },
        },
        {
          title: "양동이 상태와 두 표현 계층 갱신",
          summary: "Bucket에서 내부 상태와 월드 표현을 바꾸고 Pond·Tree에서 인벤토리 UI 갱신을 요청합니다.",
          emphasis: ["Bucket", "ItemSprite", "MeshRenderer", "Pond·Tree"],
          details: [
            ["Bucket 상태", "Fill과 Empty가 isFilled와 ItemSprite를 빈 상태·찬 상태에 맞게 바꿉니다."],
            ["월드 표현", "Bucket이 MeshRenderer의 머티리얼을 현재 상태에 맞게 교체합니다."],
            ["UI 갱신", "Pond와 Tree 호출부가 OnInventoryChanged를 발행해 기존 InventoryUI가 현재 ItemSprite를 다시 읽게 합니다."],
          ],
          tradeoff: "변경 이벤트가 Bucket이 아니라 호출부에 있어 새 사용처에서 알림이 누락될 수 있습니다. Bucket 자체 이벤트로 모으는 것이 개선 방향입니다.",
          diagram: {
            title: "양동이 상태와 월드·인벤토리 표현",
            groups: [
              { title: "Interaction", nodes: ["Pond", "Tree"] },
              { title: "Personal State", nodes: ["Bucket", "ItemSprite", "MeshRenderer"] },
              { title: "Collaborator UI", nodes: ["PlayerInventory", "InventoryUI"] },
            ],
            relations: [
              ["Pond", "dependency", "Bucket", "Fill"],
              ["Tree", "dependency", "Bucket", "Empty"],
              ["Bucket", "data", "ItemSprite", "아이콘 상태"],
              ["Bucket", "dependency", "MeshRenderer", "머티리얼"],
              ["Pond", "event", "PlayerInventory", "UI 갱신 요청"],
              ["Tree", "event", "PlayerInventory", "UI 갱신 요청"],
              ["PlayerInventory", "event", "InventoryUI", "아이콘 다시 읽기"],
            ],
          },
        },
      ],
      diagram: {
        title: "개인 시각 표현 기여 지도",
        zoomable: true,
        groups: [
          { title: "HUD", nodes: ["GameManager", "FigureUI"] },
          { title: "Bucket State", nodes: ["Bucket", "ItemSprite", "MeshRenderer"] },
          { title: "Existing UI", nodes: ["PlayerInventory", "InventoryUI"] },
        ],
        relations: [
          ["FigureUI", "dependency", "GameManager", "수치 비율"],
          ["Bucket", "data", "ItemSprite", "아이콘"],
          ["Bucket", "dependency", "MeshRenderer", "월드 표현"],
          ["Bucket", "data", "PlayerInventory", "현재 아이템"],
          ["PlayerInventory", "event", "InventoryUI", "아이콘 갱신"],
        ],
      },
    },
  ],
  troubleshooting: [
    {
      keywords: ["협업 기반", "상태 잠금", "일부 시간 행동", "입력 경계"],
      decisions: [
        ["협업 기반", "IState·PlayerStateMachine과 이동·낚시·요리 상태의 기초 구현은 협업자 작업입니다."],
        ["전환 잠금", "벌목·섭취·요리·수리 상태에서 isStateLocked를 설정해 실행 중 다른 상태 전환을 제한했습니다."],
        ["입력 제한", "잠금 상태에서 이동·줍기·버리기 입력을 제한하고 완료 처리 뒤 잠금을 해제합니다."],
        ["적용 범위", "낚시는 별도 이동 제한을 사용하며 X·C 입력에는 공통 잠금 검사가 없습니다."],
      ],
      tradeoff: "잠금이 모든 시간 행동과 입력 진입점에 공통 적용되지는 않습니다. 잠금·완료·취소 계약과 입력 검사를 공통화하는 것이 개선 방향입니다.",
      diagram: {
        title: "시간 행동의 입력 잠금과 완료 순서",
        groups: [
          { title: "Control", nodes: ["Player", "PlayerStateMachine"] },
          { title: "Timed State", nodes: ["LoggingState", "EatingState", "CookingState", "RepairState"] },
          { title: "Item State", nodes: ["PlayerInventory"] },
        ],
        relations: [
          ["Player", "dependency", "PlayerStateMachine", "입력 전 잠금 확인"],
          ["PlayerStateMachine", "aggregation", "LoggingState", "잠금 상태"],
          ["PlayerStateMachine", "aggregation", "EatingState", "잠금 상태"],
          ["PlayerStateMachine", "aggregation", "CookingState", "잠금 상태"],
          ["PlayerStateMachine", "aggregation", "RepairState", "잠금 상태"],
          ["EatingState", "dependency", "PlayerInventory", "아이템 소비"],
        ],
      },
    },
    {
      keywords: ["협업자 탐색", "현재 아이템 제외", "자식 제외", "판정 재검사"],
      decisions: [
        ["협업 기반", "ItemLayer·전방 45도·거리 우선으로 후보를 찾는 탐색 구조는 협업자가 구현했습니다."],
        ["감지 단계 보완", "현재 들고 있는 아이템과 Player 자식 Transform을 후보에서 제외했습니다."],
        ["판정 단계 보완", "Comparer.checkCraft에서도 대상이 현재 아이템인지 다시 확인해 자기 조합을 차단했습니다."],
      ],
      tradeoff: "FindObjectsOfType로 씬 전체 Transform을 순회하므로 오브젝트 수가 늘면 탐색 비용이 커집니다. OverlapSphereNonAlloc 같은 범위 질의와 거리·각도 필터로 후보 수를 먼저 줄이는 것이 개선 방향입니다.",
      diagram: {
        title: "전방 후보 선택과 자기 아이템 제외",
        groups: [
          { title: "Detector", nodes: ["Player", "ItemLayer"] },
          { title: "Inventory", nodes: ["PlayerInventory", "HeldItem"] },
          { title: "Rule", nodes: ["Comparer", "CraftManager"] },
          { title: "Result", nodes: ["TargetObject", "SystemMessageUI"] },
        ],
        relations: [
          ["Player", "dependency", "ItemLayer", "후보 필터"],
          ["Player", "dependency", "PlayerInventory", "현재 아이템 제외"],
          ["Player", "dependency", "TargetObject", "각도·거리 선택"],
          ["Player", "dependency", "Comparer", "행동 판정"],
          ["Comparer", "dependency", "CraftManager", "자기 조합 재검사"],
          ["Player", "event", "SystemMessageUI", "선택 결과"],
        ],
      },
    },
    {
      keywords: ["튜플 키", "IEqualityComparer", "대칭 비교", "XOR 해시"],
      decisions: [
        ["대칭 동등성", "RecipeItemTypeComparer.Equals는 (A, B)와 (B, A)를 같은 조합으로 판단합니다."],
        ["대칭 해시", "두 ItemType 해시를 XOR해 순서가 바뀌어도 동일한 Dictionary 버킷을 사용하게 합니다."],
        ["단일 등록", "CraftManager는 레시피를 한 번만 등록하고 보유 아이템과 대상 아이템의 순서와 무관하게 제작 함수를 조회합니다."],
      ],
      tradeoff: "현재 레시피 키는 재료 두 개로 고정되어 있고 제작 결과가 Func<Player, bool> 코드에 연결됩니다. 재료 수가 늘면 정렬된 재료 집합과 데이터 정의로 확장할 필요가 있습니다.",
      diagram: {
        title: "순서 독립 레시피 조회",
        groups: [
          { title: "Input", nodes: ["HoldItem", "TargetItem"] },
          { title: "Recipe", nodes: ["CraftManager", "RecipeItemTypeComparer", "RecipeTable"] },
          { title: "Result", nodes: ["UnlockFishing", "UnlockAxe", "CraftBucket"] },
        ],
        relations: [
          ["HoldItem", "data", "CraftManager", "ItemType A"],
          ["TargetItem", "data", "CraftManager", "ItemType B"],
          ["CraftManager", "aggregation", "RecipeTable", "튜플 Dictionary"],
          ["RecipeTable", "dependency", "RecipeItemTypeComparer", "대칭 비교·해시"],
          ...["UnlockFishing", "UnlockAxe", "CraftBucket"].map((node) => ["CraftManager", "dependency", node, "제작 결과"]),
        ],
      },
    },
    {
      keywords: ["지면 검증", "겹침 검사", "거리 가중치", "공급 속도"],
      decisions: [
        ["지면 한정", "생성 범위 위에서 Raycast하고 충돌 대상이 지정한 groundCollider인 후보만 사용합니다."],
        ["겹침 제거", "Physics.CheckSphere로 기존 아이템 주변 후보를 제외합니다."],
        ["난이도 가중치", "Iron과 Plant가 로켓과의 거리에 따라 낮은 값에서 높은 값으로 스폰 가중치를 반환합니다."],
        ["시간 밸런스", "철과 식물의 생성 루틴을 분리하고 누적 생성 횟수에 따라 대기 시간을 늘립니다."],
      ],
      diagram: {
        title: "랜덤 좌표에서 유효 스폰까지",
        groups: [
          { title: "Sampling", nodes: ["SpawnManager", "BoxCollider"] },
          { title: "Validation", nodes: ["Raycast", "GroundCollider", "CheckSphere"] },
          { title: "Weight", nodes: ["Iron", "Plant", "Rocket"] },
          { title: "Spawn", nodes: ["ValidCandidate", "ItemInstance"] },
        ],
        relations: [
          ["SpawnManager", "dependency", "BoxCollider", "무작위 후보"],
          ["SpawnManager", "dependency", "Raycast", "지면 탐색"],
          ["Raycast", "dependency", "GroundCollider", "지정 지형 확인"],
          ["SpawnManager", "dependency", "CheckSphere", "간격 검사"],
          ["Iron", "dependency", "Rocket", "거리 가중치"],
          ["Plant", "dependency", "Rocket", "거리 가중치"],
          ["SpawnManager", "aggregation", "ValidCandidate", "가중 선택"],
          ["ValidCandidate", "dependency", "ItemInstance", "생성"],
        ],
      },
    },
    {
      keywords: ["단일 상태", "머티리얼", "아이콘", "변경 이벤트"],
      decisions: [
        ["상태 변경", "Bucket.Fill과 Empty가 isFilled, ItemSprite와 MeshRenderer 머티리얼을 한 흐름에서 바꿉니다."],
        ["월드 표현", "빈 상태와 찬 상태에 맞는 머티리얼을 MeshRenderer 첫 슬롯에 적용합니다."],
        ["인벤토리 표현", "Pond와 Tree의 상호작용이 상태 변경 후 PlayerInventory.OnInventoryChanged를 발행해 InventoryUI가 현재 ItemSprite를 다시 읽습니다."],
      ],
      diagram: {
        title: "양동이 상태와 두 표현 계층 동기화",
        groups: [
          { title: "Interaction", nodes: ["Pond", "Tree"] },
          { title: "State", nodes: ["Bucket", "PlayerInventory"] },
          { title: "Presentation", nodes: ["MeshRenderer", "InventoryUI"] },
        ],
        relations: [
          ["Pond", "dependency", "Bucket", "Fill"],
          ["Tree", "dependency", "Bucket", "Empty"],
          ["Bucket", "dependency", "MeshRenderer", "머티리얼"],
          ["Bucket", "data", "PlayerInventory", "ItemSprite"],
          ["PlayerInventory", "event", "InventoryUI", "아이콘 다시 읽기"],
        ],
      },
    },
  ],
};

littleSurvivalProject.principles = [];
littleSurvivalProject.coreFeatures.forEach((feature) => {
  const implementation = littleSurvivalDesignDocument.coreFeatures.find((item) => item.title === feature.title);
  feature.keywords = implementation?.keywords || [];
  if (implementation) {
    implementation.problemEmphasis ||= feature.whyEmphasis || feature.emphasis;
    implementation.resultEmphasis ||= feature.emphasis;
  }
});
littleSurvivalDesignDocument.troubleshooting = littleSurvivalDesignDocument.troubleshooting.map((implementation, index) => {
  const item = littleSurvivalProject.troubleshooting[index];
  return {
    ...implementation,
    title: item.title,
    intent: item.summary,
    problem: item.detailProblem,
    result: item.detailSolution,
    problemEmphasis: item.problemEmphasis || implementation.keywords,
    resultEmphasis: item.solutionEmphasis || implementation.keywords,
    problemLabel: "문제 상황",
    resultLabel: "해결 방안",
  };
});
littleSurvivalProject.designDocument = littleSurvivalDesignDocument;

// Attribute changes at responsibility level: a shared file is not wholly personal work.
const lspCommit = (sha, label) => ({ label, url: `https://github.com/dlwjdeo/GEP/commit/${sha}` });
const lspContributions = (personal, shared, existing, engine = []) => [
  { type: "personal", label: "개인 구현", nodes: personal },
  { type: "shared", label: "공동 수정", nodes: shared },
  { type: "existing", label: "팀원 기반", nodes: existing },
  { type: "engine", label: "Unity·참조 대상", nodes: engine },
].filter((item) => item.nodes.length);
const [lspCraft, lspLock, lspSpawn] = littleSurvivalDesignDocument.coreFeatures;
lspCraft.diagram.contributions = lspContributions(
  ["RecipeItemTypeComparer"],
  ["Comparer", "Player", "PlayerInventory", "CraftManager", "Pond", "Campfire", "Tree", "Rocket", "Item"],
  ["IInteractable", "InventoryUI", "SystemMessageUI"],
);
lspCraft.diagram.contributionNote = "개인 구현은 신민서(tlsalstj7743) 기준입니다. 공동 수정은 양쪽의 변경이 있는 스크립트입니다. CraftManager의 레시피·대칭 비교는 직접 구현했고, 해금 UI 이벤트는 팀원이 추가했습니다. Player의 전방 탐색과 SystemMessageUI는 팀원 기반이며 판정·갱신 연결과 자기 아이템 제외를 보완했습니다.";
lspCraft.diagram.relations[0] = ["Player", "dependency", "PlayerInventory", "GetComponent·보유 아이템 조회"];
lspLock.diagram.contributions = lspContributions([], ["Player", "PlayerStateMachine", "LoggingState", "EatingState", "CookingState", "RepairState", "PlayerInventory"], ["IState", "IdleState", "MoveState", "FishingState"]);
lspLock.diagram.contributionNote = "상태 머신과 기본 행동은 팀원 구현입니다. 개인 추가 기여는 isStateLocked 전환 검사, 벌목·섭취·요리·수리의 잠금 설정·해제와 줍기·버리기 제한입니다. 공동 수정 색상은 해당 클래스 전체를 개인 구현했다는 의미가 아닙니다.";
lspLock.diagram.groups = [
  { title: "공동 수정 입력·상태 머신", nodes: ["Player", "PlayerStateMachine"] },
  { title: "팀원 기반 계약·행동", nodes: ["IState", "IdleState", "MoveState", "FishingState"] },
  { title: "개인 잠금 추가·공동 수정", nodes: ["LoggingState", "EatingState", "CookingState", "RepairState"] },
  { title: "공동 수정 보유 상태", nodes: ["PlayerInventory"] },
];
lspSpawn.diagram.contributions = lspContributions(["SpawnCandidate"], ["SpawnManager", "Item", "Iron", "Plant"], [], ["Rocket", "BoxCollider", "MeshCollider", "Physics"]);
lspSpawn.diagram.contributionNote = "후보 생성·지면/겹침 검사·가중 추첨과 Item·Iron·Plant의 GetSpawnWeight 추가는 개인 구현(cf58cbd)입니다. 철·식물별 코루틴 분리와 생성 시도 횟수별 간격 증가는 팀원 변경(ec8ce91·32d47be·fd8dd82)입니다.";
lspSpawn.decisions[3] = ["공동 밸런싱", "개인 구현한 후보 검증·가중치 선택 위에 팀원이 자원별 생성 루틴과 시도 횟수별 대기 시간 증가를 추가했습니다. 카운터는 실제 생성 성공이 아니라 생성 시도마다 증가합니다."];
lspSpawn.sources = [lspCommit("cf58cbd", "개인 · 검증·거리 가중치"), lspCommit("fd8dd82", "팀원 · 공급 간격 조정")];

const lspMergedTitles = new Set(["행동 중복 입력으로 보상 흐름이 깨지는 문제", "랜덤 자원이 지형 밖과 오브젝트 위에 생성되는 문제"]);
littleSurvivalProject.coreFeatures[1].flow = [
  ["기능", "벌목·섭취·요리·수리처럼 완료까지 시간이 필요한 행동을 상태별로 실행합니다."],
  ["문제", "행동 도중 상태 전환이나 줍기·버리기 입력이 끼어들어 완료 처리와 대상 참조가 어긋날 수 있었습니다."],
  ["해결", "팀원 상태 머신에 isStateLocked 검사와 일부 행동의 잠금·해제를 추가했습니다. 낚시·벌목의 이동 중단 경로도 수정했습니다."],
  ["결과", "적용한 상태의 중간 전환과 줍기·버리기를 제한했습니다. 낚시와 X·C 입력은 공통 잠금으로 보호되지 않아 후속 개선 범위로 남았습니다."],
];
littleSurvivalProject.coreFeatures[1].summary = "팀원 상태 구조에 행동 잠금을 추가한 문제·해결·결과를 함께 정리했습니다.";
littleSurvivalProject.coreFeatures[1].why = littleSurvivalProject.coreFeatures[1].flow[1][1];
littleSurvivalProject.coreFeatures[1].how = littleSurvivalProject.coreFeatures[1].flow[2][1];
littleSurvivalProject.coreFeatures[1].emphasis = ["isStateLocked", "상태 전환", "줍기·버리기", "낚시·벌목", "X·C 입력", "벌목·섭취·요리·수리"];
lspLock.problem = littleSurvivalProject.coreFeatures[1].flow[1][1];
lspLock.result = littleSurvivalProject.coreFeatures[1].flow[3][1];
lspLock.sources = [lspCommit("5b14fab", "개인 · 상태 잠금 추가"), lspCommit("ada3987", "개인 · 낚시·벌목 이동 전환 수정")];
littleSurvivalProject.coreFeatures[2].flow = [
  ["기능", "지면·겹침 검증을 통과한 후보 중 로켓 거리 가중치에 따라 철광석과 식물을 배치합니다."],
  ["문제", "자원이 공중·지형 밖·기존 오브젝트 위에 생기거나 한곳에 몰리면 접근성과 수집 난이도가 흔들립니다."],
  ["해결", "개인 구현한 Raycast·CheckSphere·가중치 선택으로 후보를 거릅니다. 자원별 공급 주기와 단계별 간격 조정은 팀원 작업으로 결합했습니다."],
  ["결과", "유효 후보가 있을 때 지정 지면과 간격 조건을 통과한 위치를 선택합니다. 공급 주기를 조절했지만 후속 테스트의 자원 부족·반복 플레이 의견까지 해결된 것은 아닙니다."],
];
littleSurvivalProject.coreFeatures[2].summary = "개인 구현한 스폰 검증과 공동 조정한 자원 공급을 문제·해결·결과로 설명합니다.";
littleSurvivalProject.coreFeatures[2].why = littleSurvivalProject.coreFeatures[2].flow[1][1];
littleSurvivalProject.coreFeatures[2].how = littleSurvivalProject.coreFeatures[2].flow[2][1];
littleSurvivalProject.coreFeatures[2].emphasis = ["지면·겹침 검증", "로켓 거리 가중치", "Raycast", "CheckSphere", "팀원 작업", "유효 후보", "자원 부족·반복 플레이"];
littleSurvivalProject.troubleshooting = littleSurvivalProject.troubleshooting.filter((item) => !lspMergedTitles.has(item.title));
littleSurvivalDesignDocument.troubleshooting = littleSurvivalDesignDocument.troubleshooting.filter((item) => !lspMergedTitles.has(item.title));
const [lspTargetFix, lspRecipeFix, lspBucketFix] = littleSurvivalDesignDocument.troubleshooting;
lspTargetFix.diagram.contributions = lspContributions([], ["Comparer", "Player", "PlayerInventory", "CraftManager"], ["SystemMessageUI"], ["ItemLayer", "HeldItem", "TargetObject"]);
lspTargetFix.diagram.contributionNote = "전방 45도·거리 우선 탐색은 팀원 구현(130ee15), 현재 아이템·자식 제외와 Comparer 재검사는 개인 기여(7eb871b)입니다. ItemLayer·HeldItem·TargetObject는 필터/객체 역할이며 별도 스크립트가 아닙니다.";
lspRecipeFix.diagram.contributions = lspContributions(["RecipeItemTypeComparer"], ["CraftManager"], [], ["HoldItem", "TargetItem", "RecipeTable", "UnlockFishing", "UnlockAxe", "CraftBucket"]);
lspRecipeFix.diagram.contributionNote = "대칭 Equals·XOR 해시와 레시피 조회는 개인 구현입니다. HoldItem·TargetItem·RecipeTable·Unlock 계열은 값/필드/처리 흐름 표기입니다. CraftManager의 도구 해금 UI 이벤트는 팀원이 추가했습니다.";
lspBucketFix.diagram.relations = [
  ["Pond", "dependency", "Bucket", "Fill 호출"], ["Tree", "dependency", "Bucket", "Empty 호출"],
  ["Bucket", "dependency", "MeshRenderer", "상태별 머티리얼"],
  ["Pond", "event", "PlayerInventory", "OnInventoryChanged 발행"],
  ["Tree", "event", "PlayerInventory", "OnInventoryChanged 발행"],
  ["PlayerInventory", "event", "InventoryUI", "현재 ItemSprite 다시 읽기"],
];
lspBucketFix.diagram.contributions = lspContributions([], ["Bucket", "Pond", "Tree", "PlayerInventory"], ["InventoryUI"], ["MeshRenderer"]);
lspBucketFix.diagram.contributionNote = "Bucket.Fill/Empty의 기초 상태·머티리얼 전환은 팀원 구현(ec8ce91)입니다. 개인 기여는 스프라이트·월드 머티리얼 보완과 Pond·Tree의 인벤토리 갱신 연결입니다. InventoryUI 자체는 팀원 기반입니다.";

littleSurvivalProject.coreFeatures.push({
  title: "플레이 테스트 기반 상호작용·제작 개선",
  summary: "플레이 방법·대상 선택·자원 운용 피드백을 코드 변경과 후속 평가로 연결했습니다.",
  keywords: ["상황별 안내", "자기 아이템 제외", "제작 효과", "공동 개선", "후속 평가"],
  whyEmphasis: ["조작법과 목표", "무엇과 상호작용", "자원 소모", "진행 방법"],
  emphasis: ["Comparer", "RefreshForwardTarget", "자기 아이템", "팀원", "후속 평가", "반복 플레이"],
  why: "초기 테스트에서 조작법과 목표를 모르겠고 무엇과 상호작용하는지 직관적이지 않다는 의견이 반복됐습니다. 자원 소모와 긴 행동 시간도 진행을 어렵게 했습니다.",
  how: "Comparer의 상황별 판정과 RefreshForwardTarget 연결을 보완하고, 팀원이 넓힌 탐색에서 자기 아이템을 제외했습니다. 제작 효과와 공급 주기를 함께 조정했으며 후속 평가의 개선 의견과 남은 반복 플레이 문제를 구분했습니다.",
});
littleSurvivalDesignDocument.coreFeatures.push({
  title: "플레이 테스트 기반 상호작용·제작 개선",
  intent: "테스트 의견 → 구현 변경 → 후속 평가를 연결하고 개인 수정과 팀원 작업을 구분한다.",
  keywords: ["상황별 안내", "RefreshForwardTarget", "자기 아이템 제외", "제작 효과", "공동 밸런싱"],
  problemLabel: "초기 플레이 테스트",
  problem: "초기 기록에는 조작법·목표를 알 수 없고 상호작용 대상을 판단하기 어렵다는 의견이 반복됩니다. 긴 모션, 자원 수급과 불 유지의 부담도 지적됐습니다.",
  resultLabel: "후속 평가와 남은 문제",
  result: "후속 평가에서 튜토리얼 오류 개선, 진행 방법 이해와 목표 달성 가능성을 확인했습니다. 자원 부족·반복 플레이와 낚시·양동이의 낮은 필요성을 지적한 평가도 남았습니다. 수치 측정 결과가 아닌 팀 전체 개선에 대한 정성 피드백입니다.",
  decisions: [
    ["검증 근거", "초기·후속 플레이 테스트 의견과 Git 변경 이력을 함께 확인했습니다. 아래 사례마다 개인 수정과 팀원의 기반 구현을 구분하고 관련 커밋을 연결했습니다."],
    ["개선 범위", "상황별 안내·대상 선택·제작 효과·자원 운용을 보완했습니다. 튜토리얼과 전체 UI 개선은 팀 단위 결과입니다."],
  ],
  implementationSections: [
    {
      title: "행동·대상이 불명확 → 상황별 행동 안내",
      emphasis: ["Comparer", "RefreshForwardTarget", "팀원", "자기 아이템", "현재 아이템"],
      details: [
        ["피드백", "조작법을 알기 어렵고 무엇과 상호작용하는지 직관적이지 않다는 의견이 나왔습니다."],
        ["개인 수정", "29e64b7에서 이동·보유 아이템 변경 시 RefreshForwardTarget을 호출하고 Comparer의 행동 판정 결과를 전달했습니다. 7eb871b에서는 현재 아이템과 플레이어 자식을 탐색에서 제외하고 제작 판정도 재검사했습니다."],
        ["팀원 기반", "전방 45도·거리 우선 탐색(130ee15)과 SystemMessageUI는 팀원 기반입니다. 개인 기여는 판정·갱신 연결과 잘못 선택되는 대상의 제외입니다."],
        ["결과", "선택 대상과 보유 아이템에 맞춰 행동 메시지를 갱신하고 자기 아이템이 제작 대상이 되는 경로를 제외했습니다. 후속 평가에는 전체 UI·설명 개선 뒤 진행을 파악할 수 있다는 의견이 있습니다."],
      ],
      sources: [lspCommit("29e64b7", "개인 · 상황별 갱신"), lspCommit("130ee15", "팀원 · 탐색 범위"), lspCommit("7eb871b", "개인 · 자기 아이템 제외")],
    },
    {
      title: "긴 벌목·도구 효과 불명확 → 제작에 따른 행동 변화",
      emphasis: ["40%", "60%", "팀원", "필수", "7초"],
      details: [
        ["피드백", "도끼 제작의 이점을 모르겠다는 의견과 긴 모션·상호작용 대기 시간에 대한 지적이 있었습니다."],
        ["개인 구현", "CraftManager의 도끼 제작은 현재 벌목 시간을 60%로 줄입니다. 제작 1회 기준 대기 시간이 40% 감소하며 최종 코드의 기본 7초에서는 4.2초가 됩니다. 제작 레시피와 이 효과는 개인 구현입니다."],
        ["공동 조정", "해금 아이콘 이벤트(fd8dd82), 기본 벌목 시간 3→7초와 나무 성장 시간 5→10초 변경(67c6ca6)은 팀원 작업입니다."],
        ["결과와 한계", "제작이 행동 시간·기능 해금으로 이어지게 했습니다. 후속 평가에서는 도구의 차별점은 보이지만 낚시·양동이를 만들지 않아도 클리어할 수 있다고 지적했습니다. 도구 활용을 유도하는 레벨 설계는 남은 과제입니다."],
      ],
      sources: [lspCommit("29e64b7", "개인 · 제작 효과"), lspCommit("fd8dd82", "팀원 · 해금 UI"), lspCommit("67c6ca6", "팀원 · 행동·성장 시간")],
    },
    {
      title: "자원 운용 부담 → 연료 선택·공급 주기 조정",
      emphasis: ["식물", "나무", "팀원", "공급 주기", "남은 과제"],
      details: [
        ["피드백", "재료에 비해 불이 빨리 줄어든다는 의견과 채집·이동 시간 대비 자원이 부족하다는 평가가 있습니다."],
        ["개인 수정", "d8fb4e2에서 나무 외에 식물도 연료로 판정하는 경로를 추가했습니다. 최종 Comparer는 두 재료 모두 모닥불 대상을 확인합니다. 후보 검증·거리 가중치 스폰은 cf58cbd에서 직접 구현했습니다."],
        ["공동 조정", "자원별 공급 루틴 분리와 대기 시간 증가(ec8ce91·32d47be·fd8dd82)는 팀원 작업입니다. 간격 증가는 공급량을 줄이므로 자원 부족을 해결했다고 표현하지 않았습니다."],
        ["결과와 남은 과제", "사용 가능한 연료와 자원 배치 규칙은 늘어났습니다. 밸런스가 나아졌다는 후속 의견과 자원 부담·단조로운 반복이 남았다는 의견이 함께 있어 자원 수급과 행동 동선을 더 조정할 필요가 있습니다."],
      ],
      sources: [lspCommit("d8fb4e2", "개인 · 식물 연료 판정"), lspCommit("cf58cbd", "개인 · 검증·가중 스폰"), lspCommit("ec8ce91", "팀원 · 공급 루틴")],
    },
  ],
});

// LSP presents the explanation, diagram, and result in the main detail page.
littleSurvivalProject.inlineVisuals = true;
const lspPersonalCraftNodes = new Set(["Comparer", "CraftManager", "RecipeItemTypeComparer"]);
[lspCraft, lspLock, lspSpawn, ...littleSurvivalDesignDocument.troubleshooting].forEach((item) => {
  const diagram = item.diagram;
  if (!diagram?.contributions) return;
  diagram.zoomable = true;
  const nodes = diagram.contributions.flatMap((entry) => entry.nodes);
  const personal = nodes.filter((node) => lspPersonalCraftNodes.has(node));
  diagram.contributions = diagram.contributions.map((entry) => ({
    ...entry,
    nodes: entry.type === "personal"
      ? [...new Set([...entry.nodes, ...personal])]
      : entry.nodes.filter((node) => !lspPersonalCraftNodes.has(node)),
  })).filter((entry) => entry.nodes.length);
  if (personal.length && !diagram.contributions.some((entry) => entry.type === "personal")) {
    diagram.contributions.unshift({ type: "personal", label: "개인 구현", nodes: personal });
  }
});
lspCraft.diagram.contributionNote = "개인 구현: Comparer · CraftManager · RecipeItemTypeComparer. 팀원 기반: 상태·입력·UI. 보유 아이템·대상 연결은 공동 수정했습니다.";
lspCraft.diagram.groups = [
  { title: "입력·보유 상태", nodes: ["Player", "PlayerInventory"] },
  { title: "개인 판정·제작", nodes: ["Comparer", "CraftManager", "RecipeItemTypeComparer"] },
  { title: "아이템·대상 계약", nodes: ["Item", "IInteractable"] },
];
lspCraft.diagram.relations = [
  ["Player", "dependency", "PlayerInventory", "보유 아이템 조회"],
  ["Player", "dependency", "Comparer", "아이템·대상 판정"],
  ["Player", "dependency", "IInteractable", "X 입력 실행"],
  ["Comparer", "dependency", "Item", "유형·역할 조회"],
  ["Comparer", "dependency", "CraftManager", "IsCraft 조회"],
  ["CraftManager", "aggregation", "RecipeItemTypeComparer", "레시피 키 비교"],
  ["CraftManager", "dependency", "PlayerInventory", "성공 시 재료 제거"],
];
lspCraft.diagram.contributions = lspContributions(["Comparer", "CraftManager", "RecipeItemTypeComparer"], ["Player", "PlayerInventory", "Item"], ["IInteractable"]);
lspRecipeFix.diagram.contributionNote = "제작 규칙·순서 독립 비교는 개인 구현입니다. 값·Dictionary·결과 동작은 구조 이해를 위한 역할 표기입니다.";
lspTargetFix.diagram.contributionNote = "개인: Comparer·자기 아이템 제외 조건. 팀원: 전방 45도 탐색·SystemMessageUI. Player·PlayerInventory는 공동 수정입니다.";
lspLock.diagram.contributionNote = "개인 추가: isStateLocked 검사와 일부 시간 행동의 잠금·해제. 상태 머신·기본 행동은 팀원 기반입니다.";
lspSpawn.diagram.contributionNote = "개인: 후보 검증·거리 가중치·추첨. 팀원: 철·식물 공급 주기 조정. Unity 물리·Collider는 엔진 기능입니다.";
lspBucketFix.diagram.contributionNote = "개인: 상태별 표현 보완·호출부의 UI 갱신 연결. 팀원 기반: Bucket 기초 상태 전환·InventoryUI.";

const lspVisualCore = [
  {
    key: "craft", alt: "Unity-chan과 나무·식물의 낚시 해금, 나무·철광석의 벌목 시간 감소, 철광석 두 개의 양동이 생성을 보여주는 개념도",
    brief: "보유 아이템과 대상을 함께 판정해 재료 순서와 무관하게 제작합니다. 낚시 해금·양동이 생성과 도끼의 벌목 시간 40% 단축으로 연결합니다.",
    keywords: ["재료 순서", "낚시 해금", "양동이 생성", "벌목 시간 40% 단축"],
    sources: [lspCommit("29e64b7", "제작 결과 연결")],
  },
  {
    key: "action-lock", alt: "시간 행동 시작 시 잠그고 완료 처리 뒤 해제하는 흐름과 벌목·섭취·요리·수리의 적용 범위 개념도",
    brief: "팀원 상태 구조에 잠금을 더해 시간 행동 중 상태 전환과 줍기·버리기를 제한했습니다.",
  },
  {
    key: "spawn", alt: "작은 행성에서 후보 생성, 지면·겹침 검사, 로켓 거리 기반 가중 선택의 세 단계와 후보가 없으면 생성을 취소하는 흐름",
    brief: "지면·겹침 검증과 거리 가중치로 자원 위치를 선택하며, 유효 후보가 없으면 생성을 취소합니다. 자원별 공급 주기는 팀원과 함께 조정했습니다.",
    keywords: ["지면·겹침 검증", "거리 가중치", "생성을 취소", "공급 주기"],
  },
  {
    key: "playtest", alt: "Unity-chan의 상황별 행동 안내, 도끼 제작 1회에 따른 벌목 시간 7초에서 4.2초로의 변화, 나무·식물 연료 선택을 보여주는 개념도",
    brief: "플레이 피드백을 상황별 안내·자기 아이템 제외·제작 효과에 반영했습니다. 도끼 1회 제작 시 벌목 시간은 코드 기준 7초에서 4.2초로 줄어듭니다.",
    keywords: ["상황별 안내", "자기 아이템 제외", "제작 효과", "7초에서 4.2초"],
    sources: [lspCommit("29e64b7", "개인 · 판정 갱신·제작"), lspCommit("7eb871b", "개인 · 대상 제외"), lspCommit("fd8dd82", "팀원 · 공급·해금 UI")],
  },
];
const lspVisualTroubleshooting = [
  {
    key: "target-filter", alt: "손에 든 아이템이 잘못 선택되는 경우와 이를 탐색·제작 판정 두 단계에서 제외해 지면의 대상을 선택하는 비교 개념도",
    problem: "탐색 범위를 넓히자 손에 든 아이템까지 상호작용 대상으로 선택되었습니다.",
    solution: "보유 아이템·플레이어 자식을 탐색에서 제외하고, 제작 판정에서도 자기 조합을 차단했습니다.",
    keywords: ["손에 든 아이템", "탐색에서 제외", "자기 조합을 차단"],
    sources: [lspCommit("7eb871b", "개인 · 자기 아이템 제외")],
  },
  {
    key: "recipe-order", alt: "Wood와 Iron을 잡는 순서가 바뀌어도 대칭 Equals와 XOR 해시를 거쳐 하나의 레시피에서 같은 도끼 결과를 찾는 개념도",
    problem: "재료 선택 순서에 따라 (A, B)와 (B, A)가 구분되어 레시피 중복 등록이 필요했습니다.",
    solution: "대칭 Equals와 XOR 해시로 두 순서를 같은 조합으로 조회해, 레시피를 한 번만 등록합니다.",
    keywords: ["레시피 중복", "대칭 Equals", "XOR 해시", "같은 조합"],
  },
  {
    key: "bucket-sync", alt: "양동이 내부 상태와 화면의 불일치를 Pond·Tree에서 상태 변경과 인벤토리 갱신 이벤트를 각각 호출해 맞추는 개념도",
    problem: "양동이에 물이 차도 월드·인벤토리에는 빈 양동이로 표시되었습니다.",
    solution: "상태별 스프라이트·머티리얼 갱신과 Pond·Tree의 인벤토리 갱신 이벤트를 연결했습니다.",
    keywords: ["빈 양동이", "스프라이트·머티리얼 갱신", "인벤토리 갱신 이벤트"],
  },
];
littleSurvivalProject.coreFeatures.forEach((feature, index) => { feature.visual = lspVisualCore[index]; });
littleSurvivalProject.troubleshooting.forEach((feature, index) => { feature.visual = lspVisualTroubleshooting[index]; });

const lspFeedbackImplementation = littleSurvivalDesignDocument.coreFeatures[3];
lspFeedbackImplementation.diagram = {
  title: "피드백을 반영한 판정·제작 연결", zoomable: true, direction: "LR",
  groups: [
    { title: "공동 수정 입력·보유 상태", nodes: ["Player", "PlayerInventory"] },
    { title: "개인 판정·제작", nodes: ["Comparer", "CraftManager"] },
    { title: "팀원 안내 UI", nodes: ["SystemMessageUI"] },
  ],
  relations: [
    ["PlayerInventory", "dependency", "Player", "RefreshForwardTarget 호출"],
    ["Player", "dependency", "Comparer", "보유 아이템·대상 판정"],
    ["Comparer", "dependency", "CraftManager", "조합 가능 여부 조회"],
    ["Player", "event", "SystemMessageUI", "OnChangeForwardGameObject"],
    ["CraftManager", "dependency", "Player", "벌목 시간 ×0.6"],
  ],
  contributions: lspContributions(["Comparer", "CraftManager"], ["Player", "PlayerInventory"], ["SystemMessageUI"]),
  contributionNote: "개인: 판정·갱신 연결·제작 효과. 팀원 기반: 입력·UI·전방 탐색. 클래스 사이의 현재 호출을 표시했습니다.",
};

const lspRemovedFeatureTitle = "협업 상태 구조의 행동 잠금 확장";
littleSurvivalProject.coreFeatures = littleSurvivalProject.coreFeatures.filter((feature) => feature.title !== lspRemovedFeatureTitle);
littleSurvivalDesignDocument.coreFeatures = littleSurvivalDesignDocument.coreFeatures.filter((feature) => feature.title !== lspRemovedFeatureTitle);
[...littleSurvivalProject.coreFeatures, ...littleSurvivalProject.troubleshooting].forEach((feature) => {
  feature.visual.src = `assets/gep/explainers/unitychan/${feature.visual.key}.png`;
});
// Ownership remains in the color legend; stereotypes describe actual code types only.
[...littleSurvivalDesignDocument.coreFeatures, ...littleSurvivalDesignDocument.troubleshooting].forEach((feature) => {
  if (!feature.diagram) return;
  const nodes = new Set(feature.diagram.groups.flatMap((group) => group.nodes));
  feature.diagram.stereotypes = [
    ["IInteractable", "interface"],
    ["Item", "abstract"],
    ["SpawnCandidate", "struct"],
  ].filter(([node]) => nodes.has(node));
  feature.diagram.contributionNote = "";
});

// Keep the illustrated overview short; retain the original implementation evidence below it.
const lspDetailSpecs = [
  {
    intent: "입력·안내와 실행에서 같은 아이템·대상 규칙을 사용하고, 제작 조합은 한 곳에서 조회한다.",
    decisions: [["입력 / 판정", "Player·PlayerInventory → 현재 아이템 + 전방 대상 → Comparer의 행동 판정."], ["설계 방식", "ItemType + 대상 역할 확인 → 행동 안내. 실제 실행은 대상의 IInteractable에 위임."], ["제작 조회", "튜플 Dictionary + RecipeItemTypeComparer → 재료 순서와 무관한 제작 함수 조회."], ["성공 처리", "낚시 해금 / 벌목 시간 ×0.6 / 양동이 생성 → 성공 이벤트 → 사용 재료 정리."]],
    flow: 'flowchart LR\nA["보유 아이템 + 전방 대상"] --> B["Comparer: 행동 판정"]\nB --> C["행동 안내 갱신"]\nA --> D["대상 IInteractable 실행"]\nD --> E["제작 대상이면 CraftManager"]\nE --> F["레시피 조회"]\nF --> G["효과 적용 · 성공 시 재료 정리"]',
  },
  {
    intent: "자원을 바로 생성하지 않고 지면·간격을 통과한 후보에서 거리 가중치로 선택한다.",
    decisions: [["후보 범위", "BoxCollider의 XZ 내접 원 안에서 무작위 후보 생성."], ["후보 검증", "하향 Raycast → 지정 groundCollider 일치 → CheckSphere로 아이템 겹침 제외."], ["가중 선택", "Iron·Plant.GetSpawnWeight → 로켓 거리별 가중치 → 누적 가중치 추첨."], ["공급 주기", "후보 검증·추첨은 개인 구현. 자원별 코루틴·시도 횟수별 대기 간격은 팀원 조정. 후보가 없으면 생성 취소."]],
    flow: 'flowchart TD\nA["무작위 XZ 후보"] --> B{"지정 지면에 Raycast 적중?"}\nB -->|아니오| X["후보 제외"]\nB -->|예| C{"주변 아이템과 겹침?"}\nC -->|예| X\nC -->|아니오| D["아이템별 거리 가중치"]\nD --> E["양수 가중치 후보만 수집"]\nE --> F{"유효 후보 존재?"}\nF -->|예| G["가중 추첨 → 생성"]\nF -->|아니오| H["이번 생성 취소"]',
  },
  {
    intent: "플레이 의견을 대상 선택·제작 효과·자원 운용의 코드 변경과 연결하고, 개인 수정과 팀의 후속 평가를 구분한다.",
    decisions: [["대상 선택", "이동·보유 아이템 변경 → RefreshForwardTarget → Comparer 결과로 상황별 안내 갱신."], ["제작 효과", "도끼 제작 → 벌목 시간 ×0.6. 기본 7초 기준 4.2초. 해금 표시·기본 시간 조정은 팀원 작업."], ["자원 운용", "나무·식물 연료 판정 + 검증·가중 스폰. 공급 루틴·간격은 팀원 조정."], ["평가 범위", "후속 의견: 진행 이해·목표 달성 가능. 자원 부담·반복과 일부 도구의 낮은 필요성은 남음. 정량 성능 개선으로 해석하지 않음."]],
    flow: 'flowchart LR\nA["조작·대상 불명확"] --> B["상황별 판정 · 대상 제외"]\nC["도구 효과 불명확"] --> D["제작 → 시간·기능 변화"]\nE["자원 운용 부담"] --> F["연료 선택 · 스폰 규칙"]\nB --> G["후속 플레이 의견 확인"]\nD --> G\nF --> G\nG --> H["진행 이해 개선 · 자원 부담은 남음"]',
  },
  {
    intent: "팀원의 전방 탐색을 유지하면서 자기 아이템이 대상이 되는 경로를 감지·판정 양쪽에서 막는다.",
    decisions: [["팀원 기반", "ItemLayer + 전방 45도 + 거리 우선 후보 선택."], ["감지 보완", "현재 보유 아이템·Player 자식 Transform 제외 → 외부 대상 선택."], ["판정 보완", "Comparer.checkCraft에서 현재 아이템과 대상 재비교 → 자기 조합 차단."], ["안내 연결", "RefreshForwardTarget → 행동 판정 → OnChangeForwardGameObject → SystemMessageUI."]],
    flow: 'flowchart LR\nA["전방 후보 탐색"] --> B["보유 아이템 · 자식 제외"]\nB --> C["각도·거리로 대상 선택"]\nC --> D["Comparer 제작 재검사"]\nD --> E["자기 조합 차단 · 행동 안내"]',
  },
  {
    intent: "재료 순서가 바뀌어도 같은 레시피를 찾도록 동등성 비교와 해시 규칙을 함께 맞춘다.",
    decisions: [["동등성", "Equals: (A,B) = (B,A). 정방향·역방향 두 경우 비교."], ["해시", "hash(A) XOR hash(B) → 순서를 바꿔도 같은 해시. 해시 충돌의 최종 구분은 Equals."], ["조회 구조", "Dictionary<(ItemType, ItemType), Func<Player, bool>>에 비교자 주입."], ["등록 방식", "레시피 한 번 등록 → 양방향 조회 → 제작 함수 실행."]],
    flow: 'flowchart LR\nA["나무 + 철"] --> C["대칭 Equals · XOR 해시"]\nB["철 + 나무"] --> C\nC --> D["동일 레시피 조회"]\nD --> E["도끼 효과 적용"]',
  },
  {
    intent: "양동이의 논리 상태·월드 표현을 함께 바꾸고, 사용처에서 인벤토리 갱신을 연결한다.",
    decisions: [["상태 변경", "Pond.Fill / Tree.Empty 호출 → Bucket.isFilled와 ItemSprite 갱신."], ["월드 표현", "현재 상태에 맞는 머티리얼 → MeshRenderer 첫 슬롯 적용."], ["인벤토리", "Pond·Tree → PlayerInventory.OnInventoryChanged → InventoryUI가 현재 ItemSprite 다시 읽기."], ["기여 범위", "Bucket 기초 상태·InventoryUI는 팀원 기반. 상태별 표현 보완·호출부 갱신 연결은 개인 추가."]],
    flow: 'flowchart TD\nA["Pond · Tree 상호작용"] --> B["Bucket.Fill / Empty"]\nB --> C["isFilled · ItemSprite 변경"]\nB --> D["월드 머티리얼 변경"]\nA --> E["OnInventoryChanged 발행"]\nE --> F["InventoryUI: 현재 아이콘 다시 읽기"]',
  },
];
[...littleSurvivalDesignDocument.coreFeatures, ...littleSurvivalDesignDocument.troubleshooting].forEach((feature, index) => {
  const spec = lspDetailSpecs[index];
  feature.intent = spec.intent;
  feature.decisions = spec.decisions;
  feature.flowDiagram = { title: "처리 순서와 판단 기준", caption: "현재 구현의 호출·분기 흐름", source: spec.flow, zoomable: true };
});
lspFeedbackImplementation.implementationSections.forEach((section, index) => {
  section.sources = [];
  section.details = [
    [["피드백", "조작·상호작용 대상이 불명확."], ["개인 수정", "이동·보유 변경 시 판정·안내 갱신. 현재 아이템·자식 제외 및 제작 재검사."], ["팀원 기반", "전방 45도·거리 탐색, SystemMessageUI."], ["후속 의견", "팀 전체 UI·설명 개선 후 진행 파악 가능. 단일 수정의 효과를 별도 측정한 결과는 아님."]],
    [["피드백", "긴 행동 대기 · 도끼 제작 이점 불명확."], ["개인 구현", "CraftManager 도끼 효과: 벌목 시간 ×0.6. 기본 7초 → 4.2초(제작 1회 기준)."], ["팀원 조정", "해금 아이콘 이벤트, 기본 벌목 3→7초·성장 5→10초."], ["남은 문제", "도구별 차이는 보이나 낚시·양동이 없이도 클리어 가능. 활용을 유도하는 레벨 설계 필요."]],
    [["피드백", "불 유지·채집·이동 대비 자원 수급 부담."], ["개인 수정", "식물도 모닥불 연료로 판정. 후보 검증·거리 가중 스폰."], ["팀원 조정", "자원별 공급 루틴·시도 횟수별 대기 시간 증가. 간격 증가는 공급량 감소 방향."], ["후속 의견", "밸런스 개선 의견과 자원 부담·단조로움 지적이 공존. 수급·행동 동선 조정 필요."]],
  ][index];
});
delete littleSurvivalDesignDocument.coreFeatures[1].tradeoff;
littleSurvivalDesignDocument.coreFeatures[1].flowDiagram.presentation = "compact-spawn";
littleSurvivalDesignDocument.coreFeatures[1].flowDiagram.source = littleSurvivalDesignDocument.coreFeatures[1].flowDiagram.source.replace("flowchart TD", "flowchart LR");
littleSurvivalDesignDocument.coreFeatures[1].flowDiagram.exactEndpoints = true;
littleSurvivalDesignDocument.coreFeatures[1].diagram.exactEndpoints = true;
littleSurvivalProject.coreFeatures[2].resultMedia = { type: "image", src: "assets/gep/gep-tutorial.png", title: "관련 플레이 화면 · 튜토리얼과 행동 안내" };
littleSurvivalProject.architectureOverview = {
  title: "게임플레이 전체 구조와 기여 구분",
  flow: ["입력 · 대상 탐색", "행동 판정 · 제작", "상태 실행 · 월드", "자원 스폰", "UI 반영"],
  diagram: {
    title: "Little Survival Planet 게임플레이 구조 UML",
    caption: "실제 스크립트 참조·호출·상속 관계 · 메서드·속성 제외",
    direction: "TB", zoomable: true,
    groups: [
      { title: "Player Control", nodes: ["GameManager", "Player", "PlayerMovement", "PlayerStateMachine"] },
      { title: "Interaction and Craft", nodes: ["Comparer", "CraftManager", "RecipeItemTypeComparer", "IInteractable"] },
      { title: "World and Items", nodes: ["PlayerInventory", "Item", "Bucket", "Pond", "Tree", "Rocket"] },
      { title: "Resource Spawn", nodes: ["SpawnManager", "SpawnCandidate", "Iron", "Plant"] },
      { title: "Presentation", nodes: ["SystemMessageUI", "InventoryUI", "CraftUI"] },
    ],
    relations: [
      ["GameManager", "association", "CraftManager", "매니저 참조"],
      ["GameManager", "association", "SpawnManager", "매니저 참조"],
      ["Player", "association", "PlayerMovement", "이동"],
      ["Player", "composition", "PlayerStateMachine", "상태 실행"],
      ["Player", "association", "PlayerInventory", "보유 아이템"],
      ["Player", "composition", "Comparer", "행동 판정"],
      ["Player", "dependency", "IInteractable", "대상 상호작용"],
      ["Comparer", "dependency", "CraftManager", "제작 가능 여부"],
      ["CraftManager", "aggregation", "RecipeItemTypeComparer", "튜플 키 비교"],
      ["CraftManager", "dependency", "PlayerInventory", "해금 · 재료 제거"],
      ["CraftManager", "dependency", "Player", "벌목 시간 변경"],
      ["CraftManager", "dependency", "Bucket", "프리팹 생성"],
      ["Player", "event", "SystemMessageUI", "선택 대상 · 행동 안내"],
      ["PlayerInventory", "event", "InventoryUI", "아이콘 갱신"],
      ["InventoryUI", "dependency", "CraftManager", "도구 해금 이벤트 구독"],
      ["Bucket", "inheritance", "Item", "아이템 기반"],
      ["Tree", "implementation", "IInteractable", "상호작용"],
      ["Pond", "implementation", "IInteractable", "상호작용"],
      ["Rocket", "implementation", "IInteractable", "상호작용"],
      ["Pond", "dependency", "Bucket", "물 채우기"],
      ["Tree", "dependency", "Bucket", "물 사용"],
      ["SpawnManager", "aggregation", "SpawnCandidate", "검증 후보"],
      ["SpawnManager", "dependency", "Item", "가중치 요청 · 생성"],
      ["Iron", "inheritance", "Item", "거리 가중치 재정의"],
      ["Plant", "inheritance", "Item", "거리 가중치 재정의"],
    ],
    stereotypes: [["IInteractable", "interface"], ["Item", "abstract"], ["SpawnCandidate", "struct"]],
    contributions: lspContributions(
      ["Comparer", "CraftManager", "RecipeItemTypeComparer", "SpawnCandidate"],
      ["GameManager", "Player", "PlayerMovement", "PlayerStateMachine", "PlayerInventory", "Item", "Bucket", "Pond", "Tree", "Rocket", "SpawnManager", "Iron", "Plant"],
      ["IInteractable", "SystemMessageUI", "InventoryUI", "CraftUI"],
    ),
  },
};

littleSurvivalProject.architectureOverview.diagram = {
  title: "모듈별 시스템 아키텍처",
  caption: "플레이어 제어 · 판정·제작 · 월드·자원 · UI / 대표 클래스와 실제 연결 관계",
  zoomable: true,
  direction: "LR",
  groups: [
    { title: "PlayerControl", nodes: ["Player", "PlayerInventory", "PlayerStateMachine"] },
    { title: "InteractionCraft", nodes: ["Comparer", "CraftManager", "RecipeItemTypeComparer"] },
    { title: "WorldResources", nodes: ["SpawnManager", "Item"] },
    { title: "Presentation", nodes: ["SystemMessageUI", "InventoryUI"] },
  ],
  relations: [
    ["Player", "association", "PlayerInventory", "보유 아이템"],
    ["Player", "composition", "PlayerStateMachine", "상태 실행"],
    ["Player", "composition", "Comparer", "행동 판정"],
    ["Comparer", "dependency", "CraftManager", "레시피 확인"],
    ["CraftManager", "aggregation", "RecipeItemTypeComparer", "키 비교"],
    ["CraftManager", "dependency", "PlayerInventory", "재료 제거 · 해금"],
    ["PlayerInventory", "dependency", "Item", "현재 아이템"],
    ["SpawnManager", "dependency", "Item", "가중치 조회 · 생성"],
    ["Player", "event", "SystemMessageUI", "행동 안내"],
    ["PlayerInventory", "event", "InventoryUI", "표시 갱신"],
  ],
  stereotypes: [["Item", "abstract"]],
  contributions: lspContributions(
    ["Comparer", "CraftManager", "RecipeItemTypeComparer"],
    ["Player", "PlayerInventory", "PlayerStateMachine", "SpawnManager", "Item"],
    ["SystemMessageUI", "InventoryUI"],
  ),
};

const useLspOrthogonalRouting = (diagram) => {
  if (!diagram) return;
  diagram.routing = "elk";
  diagram.edgeStyle = "linear";
};
useLspOrthogonalRouting(littleSurvivalProject.architectureOverview.diagram);
[...littleSurvivalDesignDocument.coreFeatures, ...littleSurvivalDesignDocument.troubleshooting].forEach((feature) => {
  useLspOrthogonalRouting(feature.diagram);
  useLspOrthogonalRouting(feature.flowDiagram);
  (feature.implementationSections || []).forEach((section) => useLspOrthogonalRouting(section.diagram));
});

// Reuse the approved inline illustration layout without changing existing Other Functions.
const everwindVisualRoot = "assets/everwind/explainers";
const everwindCoreVisuals = [
  {
    key: "everwind-content", file: "compact/core-01-content.png",
    brief: "아이템·레시피·퀘스트의 정의와 실행 상태를 분리하고, 스킬은 추상 타입과 파생 클래스로 확장합니다.",
    keywords: ["정의와 실행 상태", "추상 타입", "파생 클래스"],
  },
  {
    key: "everwind-iocp", file: "compact/core-02-session-memory.png",
    brief: "C++ 스마트 포인터로 세션 소유권과 참조를 구분하여 메모리를 자동 관리합니다.",
    keywords: ["C++ 스마트 포인터", "세션 소유권", "메모리", "자동 관리"],
  },
  {
    key: "everwind-multiplayer", file: "compact/core-03-map.png",
    brief: "세션을 맵별로 구분하고 같은 맵 사용자에게만 입장·이동·퇴장을 전달합니다. 맵 이동 시 이전 맵에서 빠지고 새 맵에 등록됩니다.",
    keywords: ["맵별로 구분", "같은 맵 사용자", "입장·이동·퇴장", "새 맵에 등록"],
  },
];
const everwindTroubleshootingVisuals = [
  {
    key: "everwind-initialization", file: "compact/trouble-01-initialization.png",
    problem: "매니저 생성만으로 초기화 완료를 보장할 수 없어, 씬 전환 중 준비되지 않은 참조를 사용했습니다.",
    solution: "등록과 초기화를 분리하고 우선순위로 실행합니다. 서비스는 먼저, 인게임 매니저는 월드 조립 후 준비합니다.",
    keywords: ["초기화 완료", "준비되지 않은 참조", "등록과 초기화", "우선순위", "월드 조립 후"],
  },
  {
    key: "everwind-singleton-base", file: "troubleshooting/02-singleton-common-base.png",
    problem: "서로 다른 제네릭 싱글톤을 하나의 목록으로 초기화하기 어려웠습니다.",
    solution: "비제네릭 공통 베이스로 등록·초기화하고, 제네릭 베이스는 타입별 접근과 인스턴스 수명을 맡깁니다.",
    keywords: ["제네릭 싱글톤", "비제네릭 공통 베이스", "타입별 접근", "인스턴스 수명"],
  },
  {
    key: "everwind-world-transition", file: "compact/trouble-02-world.png",
    problem: "맵 이동 후 이전 오브젝트·전투 상태·타깃 UI가 남고, 위치 보정이 새 좌표와 충돌했습니다.",
    solution: "이전 맵 소속과 월드 상태를 정리한 뒤 새 월드를 조립합니다. 좌표 적용 중에는 CharacterController를 잠시 끕니다.",
    keywords: ["전투 상태", "타깃 UI", "위치 보정", "월드 상태를 정리", "CharacterController"],
  },
  {
    key: "everwind-ownership", file: "troubleshooting/04-monster-ownership.png",
    problem: "여러 클라이언트의 몬스터 제어와 중복 사망 요청으로 위치·공격·사망 상태가 엇갈렸습니다.",
    solution: "소유자만 계산하고 나머지는 보간합니다. 일부 이동·공격·사망 요청에 Owner 검증과 중복 요청 제한을 적용했습니다.",
    keywords: ["몬스터 제어", "중복 사망 요청", "보간", "Owner 검증", "중복 요청 제한"],
  },
  {
    key: "everwind-refill", file: "compact/trouble-03-refill.png",
    problem: "클라이언트별 리젠과 전체 목록 재전송으로 중복 생성이 발생하고, 스폰 좌표가 경사진 지형 높이와 맞지 않았습니다.",
    solution: "서버가 부족한 수량만 보충해 신규 개체를 전송합니다. 클라이언트는 인스턴스 ID로 중복을 거르고 Raycast로 높이를 보정합니다.",
    keywords: ["중복 생성", "지형 높이", "부족한 수량", "신규 개체", "인스턴스 ID", "Raycast"],
  },
  {
    key: "everwind-animation", file: "compact/trouble-04-animation.png",
    problem: "공격·피격마다 Animator 상태를 늘리면 전이 구조가 반복되고, 같은 행동의 클립·속도 차이를 관리하기 어려웠습니다.",
    solution: "공통 전이는 유지하고 개체별 Animator Override로 키 클립을 교체합니다. 애니메이션 세트와 공격별 속도로 표현을 나눕니다.",
    keywords: ["전이 구조", "클립·속도", "공통 전이", "Animator Override", "애니메이션 세트"],
  },
  {
    key: "everwind-minimap", file: "compact/trouble-05-minimap.png",
    problem: "미니맵 이미지와 월드 좌표가 어긋나고, UI 준비가 늦으면 맵 변경 이벤트를 놓쳤습니다.",
    solution: "맵별 이미지·위치·회전·크기 보정값을 함께 적용합니다. UI 시작 시 현재 맵을 다시 조회해 초기 표시를 맞춥니다.",
    keywords: ["월드 좌표", "맵 변경 이벤트", "보정값", "현재 맵을 다시 조회"],
  },
];
everwindProject.coreFeatures.slice(3).forEach((feature) => {
  const implementationIndex = everwindDesignDocument.coreFeatures.findIndex((item) => item.title === feature.title);
  const implementation = everwindDesignDocument.coreFeatures[implementationIndex];
  everwindProject.otherFeatures.push({
    title: feature.title, summary: feature.summary, keywords: feature.keywords,
    domain: ["재접속 가능한 게임 상태 영속화", "서버 타이머와 맵별 몬스터 보충"].includes(feature.title) ? "SERVER / DB" : "CLIENT",
    details: [["설계 의도", feature.why], ["설계 방식", feature.how]],
    diagram: implementation.diagram, tradeoff: implementation.tradeoff,
    implementationIndex, resultMedia: feature.media || feature.video,
  });
});
everwindProject.coreFeatures = everwindProject.coreFeatures.slice(0, 3);
everwindProject.inlineVisuals = true;
everwindProject.resultPoster = "assets/everwind-combat.png";
everwindProject.coreFeatures.forEach((feature, index) => {
  const visual = everwindCoreVisuals[index];
  feature.visual = { ...visual, src: `${everwindVisualRoot}/${visual.file}`, alt: `${feature.title} 구현 흐름 개념도` };
});
everwindProject.troubleshooting.forEach((feature, index) => {
  const visual = everwindTroubleshootingVisuals[index];
  feature.visual = { ...visual, src: `${everwindVisualRoot}/${visual.file}`, alt: `${feature.title} 문제·해결 개념도` };
});

// Keep one reading location per implementation topic; preserve the source-backed details.
const [ewInit, ewBase, ewWorld, ewOwner, ewRefill] = everwindProject.troubleshooting;
const [ewInitDoc, ewBaseDoc, ewWorldDoc, ewOwnerDoc, ewRefillDoc] = everwindDesignDocument.troubleshooting;
const ewOtherByTitle = (title) => everwindProject.otherFeatures.find((feature) => feature.title === title);
const ewMainThread = ewOtherByTitle("Unity 메인 스레드와 지연 데이터 조립");
const ewSpawnDefinition = ewOtherByTitle("맵·몬스터 스폰 기준");
const ewTimer = ewOtherByTitle("서버 타이머와 맵별 몬스터 보충");
const ewTimerDoc = everwindDesignDocument.coreFeatures[ewTimer.implementationIndex];
const ewImplementationSection = (feature) => ({
  title: feature.title,
  summary: feature.intent || feature.summary,
  details: feature.decisions || feature.details,
  diagram: feature.diagram,
  emphasis: feature.keywords,
  sources: feature.sources,
});

// Shared singleton type management belongs with registration/initialization.
ewInit.title = "싱글톤 등록·초기화 순서와 공통 베이스";
ewInit.summary = "공통 베이스로 매니저를 모으고 등록·초기화·씬 수명을 나눠 관리했습니다.";
ewInit.visual = { ...ewInit.visual,
  problem: "서로 다른 싱글톤을 함께 관리하기 어렵고, 생성만으로 초기화 완료를 보장할 수 없었습니다.",
  solution: "공통 베이스로 등록하고 우선순위에 따라 초기화합니다. 서비스는 먼저, 인게임 매니저는 월드 조립 후 준비합니다.",
  keywords: ["공통 베이스", "초기화 완료", "우선순위", "월드 조립 후"],
};
ewInitDoc.title = ewInit.title;
ewInitDoc.intent = ewInit.summary;
ewInitDoc.problem = ewInit.visual.problem;
ewInitDoc.result = ewInit.visual.solution;
ewInitDoc.decisions = ewInitDoc.decisions.map(([label, copy]) => [label, label === "월드 이후 준비"
  ? "월드 조립이 끝난 뒤 InitializeIngame으로 인게임 매니저의 Init을 호출합니다. 씬 준비를 초기화의 선행 조건으로 둡니다."
  : copy]);
ewInitDoc.implementationSections = [ewImplementationSection(ewBaseDoc)];
ewInitDoc.tradeoff = ewBaseDoc.tradeoff;

// Keep map-scoped relay in Core 03 and explain monster authority separately.
const ewMultiplayer = everwindDesignDocument.coreFeatures[2];
ewMultiplayer.intent = "다른 맵에 있는 플레이어 정보까지 브로드캐스팅하면 불필요한 패킷 송수신이 발생하므로, 브로드캐스팅 범위를 맵 단위로 나누어 송수신 범위를 제한해야 한다.";
ewMultiplayer.keywords = ["맵 컨텍스트", "MapData", "같은 맵 전파", "입장/이동/퇴장"];
ewMultiplayer.problem = "다른 맵 사용자에게까지 상태를 보내면 불필요한 트래픽과 객체 관리 비용이 늘어납니다.";
ewMultiplayer.decisions = [
  ["맵 소속", "세션을 MapData에 등록하고 맵 ID에 따라 같은 월드를 공유할 사용자를 구분합니다."],
  ["전파 범위", "입장·이동·퇴장 상태는 같은 맵의 세션을 대상으로 전달합니다."],
  ["소속 변경", "맵 이동 시 이전 맵에서 세션을 제거하고 새 맵에 등록해 이후 전파 대상을 바꿉니다."],
];
ewMultiplayer.result = "서로 다른 맵의 전파 범위를 나누고 현재 맵에 속한 사용자에게만 상태를 전달합니다.";
ewMultiplayer.diagram.groups = ewMultiplayer.diagram.groups.map((group) => ({ ...group, nodes: group.nodes.filter((node) => node !== "EnemyNetworkSync") }));
const ewMapFeature = everwindProject.coreFeatures[2];
ewMapFeature.keywords = [...ewMultiplayer.keywords];
ewMapFeature.emphasis = [...ewMultiplayer.keywords];
ewMapFeature.why = ewMultiplayer.problem;
ewMapFeature.how = ewMapFeature.visual.brief;
everwindProject.otherFeatures.push({
  title: "몬스터 소유권·원격 보간과 사망 요청 검증",
  domain: "CLIENT / SERVER",
  summary: "소유 클라이언트가 몬스터를 계산하고 나머지는 보간합니다. 일부 요청의 소유자와 중복 사망 요청을 검사합니다.",
  keywords: ewOwnerDoc.keywords,
  details: [["문제 상황", ewOwnerDoc.problem], ...ewOwnerDoc.decisions],
  diagram: ewOwnerDoc.diagram,
  tradeoff: ewOwnerDoc.tradeoff,
});

// Queue dispatch and scene cleanup are a single world-assembly troubleshooting topic.
ewWorld.title = "수신 스레드와 씬 전환의 월드 조립·정리";
ewWorld.summary = "수신 데이터의 메인 스레드 반영과 씬 전환 시 이전 월드 정리를 연결했습니다.";
ewWorld.visual = { ...ewWorld.visual,
  problem: "소켓 응답과 씬 준비 시점이 달랐고, 맵 전환 후 이전 오브젝트·전투 UI가 남았습니다.",
  solution: "수신 데이터를 보관하고 Unity 반영은 메인 스레드 큐로 넘깁니다. 이전 상태를 정리한 뒤 새 월드를 조립합니다.",
  keywords: ["씬 준비 시점", "이전 오브젝트·전투 UI", "메인 스레드 큐", "새 월드를 조립"],
};
ewWorldDoc.title = ewWorld.title;
ewWorldDoc.problem = ewWorld.visual.problem;
ewWorldDoc.result = ewWorld.visual.solution;
ewWorldDoc.intent = "네트워크 수신과 Unity 반영 시점을 구분하고, 씬 전환의 정리·조립 순서를 맞춘다.";
ewWorldDoc.implementationSections = [ewImplementationSection(ewMainThread)];
ewWorldDoc.tradeoff = ewMainThread.tradeoff;
ewWorld.resultMedia = ewMainThread.media;

// Spawn definitions, scheduling, refill and ground correction stay together.
ewRefill.title = "서버 타이머 기반 몬스터 보충과 스폰 보정";
ewRefill.summary = "스폰 정의와 반복 타이머를 연결하고 증분 전송·중복 검사·높이 보정으로 생성 상태를 맞췄습니다.";
ewRefill.visual = { ...ewRefill.visual,
  problem: "클라이언트별 리젠과 전체 목록 재전송으로 중복 생성이 발생하고, 스폰 높이가 경사진 지형과 맞지 않았습니다.",
  solution: "서버 타이머가 부족한 수량만 보충해 신규 개체를 전송합니다. 클라이언트는 인스턴스 ID와 Raycast로 중복·높이를 보정합니다.",
  keywords: ["중복 생성", "스폰 높이", "서버 타이머", "부족한 수량", "인스턴스 ID", "Raycast"],
};
ewRefillDoc.title = ewRefill.title;
ewRefillDoc.intent = "스폰 정의·시간 작업·증분 전송과 클라이언트 생성을 하나의 흐름으로 연결한다.";
ewRefillDoc.problem = ewRefill.visual.problem;
ewRefillDoc.result = ewRefill.visual.solution;
ewRefillDoc.implementationSections = [ewImplementationSection(ewSpawnDefinition), ewImplementationSection(ewTimerDoc)];
ewRefillDoc.decisions = ewRefillDoc.decisions.map(([label, copy]) => [label, copy.replace("주기 실행 구조는 Core Feature의 서버 타이머에서 설명합니다.", "주기 실행 구조는 아래 서버 타이머 설명에서 이어집니다.")]);
ewRefillDoc.tradeoff = "클라이언트 Raycast에 의존하는 지면 보정에 Ground 레이어·스폰 반경 검증과 탐색 실패 시 재시도 정책을 추가해야 합니다. 몬스터 이동·공격 판정은 서버 권위로 이전하고, 몬스터 스폰을 담당하는 소형 풀을 모듈화해 각 풀의 범위 안에서 몬스터 무리가 자동으로 생성되도록 확장하는 것이 개선 방향입니다.";
ewRefill.resultMedia = ewTimer.resultMedia;

// Put tutorial event consumption and popup UI mechanics in their own Other Functions.
const ewContent = everwindDesignDocument.coreFeatures[0];
const ewTutorialSection = ewContent.implementationSections.find((section) => section.title === "튜토리얼 단계 계약과 등록 기반 확장");
const ewPopupSection = ewContent.implementationSections.find((section) => section.title === "팝업·인벤토리·장비·제작 UI");
ewContent.implementationSections = ewContent.implementationSections.filter((section) => section !== ewTutorialSection && section !== ewPopupSection && section.title !== "스킬·아이템·장비·제작");
ewContent.decisions = ewContent.decisions.map(([label, copy]) => [label, copy
  .replace("아이템은 IUsableItem, 스킬은 추상 Skill, 튜토리얼은 ITutorialStep을 사용합니다.", "아이템은 IUsableItem, 스킬은 추상 Skill을 사용합니다.")
  .replace("스킬 실행은 Skill, 아이템 사용은 IUsableItem, 튜토리얼 단계는 ITutorialStep으로 요청합니다.", "스킬 실행은 Skill, 아이템 사용은 IUsableItem으로 요청합니다.")]);
const ewEvents = ewOtherByTitle("이벤트 기반 퀘스트·튜토리얼");
const ewEventsDoc = everwindDesignDocument.coreFeatures[ewEvents.implementationIndex];
ewEventsDoc.implementationSections = [ewTutorialSection];
ewEvents.details[1][1] = "처치·획득·제작 결과를 PlayEvents로 발행합니다. QuestManager와 현재 튜토리얼 단계는 필요한 사건을 구독해 목표와 비교하고, 단계 종료 시 구독을 해제합니다.";
ewEventsDoc.decisions = ewEventsDoc.decisions.filter(([label]) => label !== "조건 해석");
ewEventsDoc.diagram.groups = ewEventsDoc.diagram.groups.filter((group) => group.title !== "Progress");
ewEventsDoc.diagram.relations = ewEventsDoc.diagram.relations.filter(([from, type, to]) => to !== "QuestProgressData");
const ewPopup = ewOtherByTitle("퀘스트 목록·팝업 입력·사망 UI");
ewPopup.implementationSections = [ewPopupSection];

everwindProject.otherFeatures = everwindProject.otherFeatures.filter((feature) => ![ewMainThread, ewSpawnDefinition, ewTimer].includes(feature));
everwindProject.troubleshooting = everwindProject.troubleshooting.filter((feature) => ![ewBase, ewOwner].includes(feature) && feature.title !== "맵 전환 후 미니맵 좌표가 어긋나는 문제");
everwindDesignDocument.troubleshooting = everwindDesignDocument.troubleshooting.filter((feature) => ![ewBaseDoc, ewOwnerDoc].includes(feature) && feature.title !== "맵 전환 후 미니맵 좌표가 어긋나는 문제");

const everwindOtherVisuals = [
  { file: "compact/other-01-hud.png", keywords: ["UI 이벤트", "재바인딩", "화면에 반영"] },
  { file: "compact/other-02-popup.png", keywords: ["퀘스트 진행 상태", "UI 조작", "카메라 조작", "중복 소비"] },
  { file: "compact/other-03-routing.png", keywords: ["Packet ID", "세션·월드·Queries", "SQL"] },
  { file: "compact/other-04-persistence.png", keywords: ["위치·맵 저장", "정상 로그아웃", "상태 저장 요청", "로그인 조회"] },
  { file: "compact/other-05-combat.png", keywords: ["진입·갱신·종료", "상태 클래스", "타격 시점"] },
  { file: "compact/other-06-events.png", keywords: ["이벤트", "직접 의존하지 않게"] },
  { file: "compact/other-07-ownership.png", keywords: ["소유 클라이언트", "보간", "소유자", "중복 사망 요청"] },
];
everwindProject.otherFeatures.forEach((feature, index) => {
  const visual = everwindOtherVisuals[index];
  feature.visual = {
    key: `everwind-other-${index + 1}`,
    src: `${everwindVisualRoot}/${visual.file}`,
    alt: `${feature.title} 구현 흐름 개념도`,
    brief: feature.summary,
    keywords: visual.keywords,
  };
  const intent = (feature.details || []).find(([label]) => label === "설계 의도");
  feature.inlineImplementation = feature === everwindProject.otherFeatures[6]
    ? ewOwnerDoc
    : feature.implementationIndex !== undefined
      ? everwindDesignDocument.coreFeatures[feature.implementationIndex]
      : {
        intent: intent?.[1] || feature.summary,
        keywords: feature.keywords,
        decisions: (feature.details || []).filter(([label]) => label !== "설계 의도"),
        diagram: feature.diagram,
        implementationSections: feature.implementationSections,
        tradeoff: feature.tradeoff,
      };
});

// Combine progression and its UI in one reading location, preserving existing details.
ewOwnerDoc.intent = "완전한 서버 권위 구조가 아닌 환경에서 몬스터 상태를 동기화하려면, 몬스터별로 하나의 Owner 플레이어를 정하고 해당 플레이어가 계산한 데이터를 기준으로 다른 클라이언트에서 보간해야 합니다.";
const ewQuestUiKeywords = ["PlayEvents", "진행 상태", "UIEvents", "퀘스트·튜토리얼", "입력 분리"];
const ewQuestUiSummary = "처치·채집·제작 이벤트로 퀘스트와 튜토리얼을 진행하고, 진행 상태를 UI에 반영합니다. 퀘스트 목록·팝업·사망 화면의 표시와 UI·카메라 입력을 함께 관리합니다.";
const ewQuestUi = {
  ...ewEvents,
  title: "이벤트 기반 퀘스트·튜토리얼과 UI",
  domain: "CLIENT",
  summary: ewQuestUiSummary,
  keywords: ewQuestUiKeywords,
  visual: {
    key: "everwind-quest-tutorial-ui",
    src: `${everwindVisualRoot}/compact/other-quest-tutorial-ui.png?v=flow2`,
    alt: "행동 이벤트에서 퀘스트·튜토리얼 진행과 UI 표시·입력 분리로 이어지는 개념도",
    brief: ewQuestUiSummary,
    keywords: ewQuestUiKeywords,
  },
  inlineImplementation: {
    intent: "게임플레이 시스템이 발행한 사건을 퀘스트와 튜토리얼이 각자의 조건으로 해석하고, 계산된 진행 상태를 UI에 반영합니다. UI 표시와 입력 처리를 함께 정리해 목록 조작과 카메라 조작이 같은 입력을 중복 소비하지 않도록 합니다.",
    keywords: ewQuestUiKeywords,
    decisions: [
      ...ewEventsDoc.decisions,
      ["진행 상태와 화면 연결", "QuestManager가 진행 변경을 UIEvents로 알리면 QuestUI가 목록을 갱신합니다. 튜토리얼은 현재 단계가 필요한 사건을 구독하고 단계별 안내를 표시합니다."],
      ...ewPopup.inlineImplementation.decisions,
    ],
    diagram: {
      title: "행동 이벤트·진행 상태·UI 연결 구조",
      groups: [
        { title: "Gameplay", nodes: ["Enemy", "FieldItem", "CraftUI"] },
        { title: "Events", nodes: ["PlayEvents", "UIEvents"] },
        { title: "Progression", nodes: ["QuestManager", "TutorialGuide", "CraftStep"] },
        { title: "UI and Input", nodes: ["QuestUI", "PopUpUIManager", "DeadUI", "CameraMoving", "InputManager"] },
      ],
      relations: [
        ...ewEventsDoc.diagram.relations,
        ...ewPopup.diagram.relations,
        ["QuestManager", "event", "UIEvents", "진행 변경 알림"],
        ["UIEvents", "event", "PopUpUIManager", "사망 UI 열기·닫기"],
        ["PopUpUIManager", "dependency", "DeadUI", "사망 화면 표시"],
      ],
    },
    implementationSections: [...(ewEventsDoc.implementationSections || []), ...(ewPopup.inlineImplementation.implementationSections || [])]
      .map(({ tradeoff, ...section }) => section),
  },
};
everwindProject.otherFeatures = everwindProject.otherFeatures
  .filter((feature) => feature !== ewEvents && feature.title !== "패킷 라우팅과 DB 접근 경계")
  .map((feature) => feature === ewPopup ? ewQuestUi : feature);

// RPG showcase: implementation list, focused difficulties and comparison media.
const rpgFieldProject = projects["project-3"];
rpgFieldProject.graphicsShowcase = {
  features: rpgFieldProject.coreFeatures.map(({ summary, ...feature }) => ({ ...feature, copy: summary })),
  cases: [
    { source: 0, title: "월드 행렬 누적으로 공전 궤도가 틀어지는 문제", overviewSummary: "오브젝트별 World Matrix를 두고 매 프레임 행렬을 다시 구성했습니다.", explanationImage: "assets/rpg-field/explainers/world-matrix-before-after.png", before: "궤도·위치 이탈", after: "기준값에서 행렬 재구성", steps: ["변환 누적 확인", "고정 위치 좌표 분리", "매 프레임 행렬 재구성"] },
    { source: 2, title: "FBX 본 데이터로 캐릭터 메시가 뒤틀리는 문제", overviewSummary: "본 계층을 로그로 추적하고 불필요한 본 정보를 제외했습니다.", comparisonVideos: { before: "assets/rpg-field/videos/skinning-before.mp4", after: "assets/rpg-field/videos/skinning-after.mp4" }, before: "본 뒤틀림 발생", after: "본 계층 수정 후 정상 동작", steps: ["본 이름·계층 로그 비교", "불필요한 본 정보 식별", "유효 계층으로 본 행렬 계산"] },
    { source: 3, title: "빌보드가 카메라를 안정적으로 바라보지 못한 점", overviewSummary: "변환 책임 분리와 카메라 정렬을 검토했지만 구현을 완료하지 못했습니다.", hideFlow: true, hideComparison: true, unresolved: true, steps: [] },
  ].map((item, index) => ({
    ...item,
    original: rpgFieldProject.troubleshooting[item.source],
    problemCopy: [
      "공전을 구현할 때 오브젝트가 설정한 궤도를 이탈하는 현상이 발생했습니다.",
      "FBX 애니메이션 재생 시 캐릭터 메시가 뒤틀리거나 관절이 비정상적으로 늘어나는 현상이 발생했습니다.",
      "빌보드를 구현할 때 오브젝트가 카메라 시점에 맞춰 회전하지 않고 X·Y·Z축으로 과도하게 회전했습니다.",
    ][index],
    resolutionCopy: [
      "기존 World Matrix에 회전·이동 행렬을 계속 곱하면서 변환이 누적되는 것이 원인이었습니다. 오브젝트 자체를 클래스화해 각각의 World Matrix를 멤버로 갖도록 하고, 고정 위치와 현재 회전·이동을 기준으로 매 프레임 행렬을 새로 구성했습니다.",
      "Assimp가 읽은 본 계층에 실제 스키닝에 필요하지 않은 보조 정보가 포함된 것을 확인했습니다. 본 이름·계층을 로그로 출력해 원본과 비교하고, 불필요한 본 정보를 제외한 뒤 유효한 부모·자식 관계와 가중치로 최종 본 행렬을 계산했습니다.",
      "오브젝트를 클래스화해 별도의 World Matrix를 할당받더라도, 해당 행렬을 매핑하는 과정에서 행렬곱이 꼬이는 것으로 추측했습니다. 위치·회전·크기를 분리해 카메라 방향으로 행렬을 재구성하는 방식을 검토했지만, 3D 빌보드는 구현하지 못했습니다.",
    ][index],
  })),
};

const modal = document.querySelector("#project-modal");
const closeButton = modal.querySelector(".modal-close");
const overviewJumpButton = modal.querySelector("#modal-jump-overview");
const designOpenButton = modal.querySelector("#modal-open-design");
const designModal = document.querySelector("#design-modal");
const designModalClose = designModal.querySelector(".design-modal-close");
const designModalProjectType = designModal.querySelector("#design-modal-project-type");
const designToc = designModal.querySelector("#design-toc-list");
const featureDesignModal = document.querySelector("#feature-design-modal");
const featureDesignClose = featureDesignModal.querySelector(".design-modal-close");
const featureDesignTitle = featureDesignModal.querySelector("#feature-design-title");
const featureDesignContent = featureDesignModal.querySelector("#feature-design-content");
const technicalDocumentList = designModal.querySelector("#technical-document-list");
const umlZoomModal = document.querySelector("#uml-zoom-modal");
const umlZoomCanvas = umlZoomModal.querySelector("#uml-zoom-canvas");
const umlZoomViewport = umlZoomModal.querySelector(".uml-zoom-viewport");
const umlZoomScale = umlZoomModal.querySelector("#uml-zoom-scale");
const umlZoomValue = umlZoomModal.querySelector("#uml-zoom-value");
const umlZoomClose = umlZoomModal.querySelector(".design-modal-close");
const designFields = {
  kicker: designModal.querySelector("#design-document-kicker"),
  title: designModal.querySelector("#design-document-title"),
  summary: designModal.querySelector("#design-document-summary"),
  keywords: designModal.querySelector("#design-document-keywords"),
  systemFlow: designModal.querySelector("#design-system-flow"),
  overallDiagram: designModal.querySelector("#design-overall-diagram"),
};
const videoModal = document.querySelector("#video-modal");
const videoModalTitle = videoModal.querySelector("#video-modal-title");
const featureVideo = videoModal.querySelector("#feature-video");
const featureImage = videoModal.querySelector("#feature-image");
const featureMediaGrid = videoModal.querySelector("#feature-media-grid");
const videoModalClose = videoModal.querySelector(".video-modal-close");
const imageZoomOverlay = videoModal.querySelector("#image-zoom-overlay");
const imageZoomTitle = videoModal.querySelector("#image-zoom-title");
const imageZoomImage = videoModal.querySelector("#image-zoom-image");
const imageZoomClose = videoModal.querySelector(".image-zoom-close");
const modalFields = {
  type: modal.querySelector("#modal-type"),
  title: modal.querySelector("#modal-title"),
  period: modal.querySelector("#modal-period"),
  feature: modal.querySelector("#modal-feature"),
  challenge: modal.querySelector("#modal-challenge"),
  solution: modal.querySelector("#modal-solution"),
  tags: modal.querySelector("#modal-tags"),
  gallerySection: modal.querySelector(".modal-gallery"),
  galleryIndex: modal.querySelector("#modal-gallery-index"),
  gallery: modal.querySelector("#modal-gallery-images"),
  otherProjectsSection: modal.querySelector("#modal-other-projects"),
  otherProjects: modal.querySelector("#modal-other-project-list"),
  overview: modal.querySelector("#modal-overview"),
  overviewIndex: modal.querySelector("#modal-overview-index"),
  overviewTitle: modal.querySelector("#modal-overview-title"),
  overviewCopy: modal.querySelector("#modal-overview-copy"),
  motivation: modal.querySelector("#modal-motivation"),
  motivationTitle: modal.querySelector("#modal-motivation-title"),
  motivationCopy: modal.querySelector("#modal-motivation-copy"),
  info: modal.querySelector("#modal-info"),
  architectureSummary: modal.querySelector("#modal-architecture-summary"),
  architectureTitle: modal.querySelector("#modal-architecture-title"),
  architectureFlow: modal.querySelector("#modal-architecture-flow"),
  architectureDiagram: modal.querySelector("#modal-architecture-diagram"),
  detail: modal.querySelector("#modal-detail"),
  outline: modal.querySelector("#modal-outline-list"),
  principles: modal.querySelector("#modal-principle-list"),
  principlesSection: modal.querySelector("#modal-principles"),
  principlesIndex: modal.querySelector("#modal-principles-index"),
  features: modal.querySelector("#modal-feature-list"),
  featuresSection: modal.querySelector("#modal-features"),
  featuresIndex: modal.querySelector("#modal-features-index"),
  others: modal.querySelector("#modal-other-feature-list"),
  othersSection: modal.querySelector("#modal-others"),
  othersIndex: modal.querySelector("#modal-others-index"),
  othersToggle: modal.querySelector("#modal-others-toggle"),
  troubleshootingSection: modal.querySelector("#modal-troubleshooting"),
  troubleshootingIndex: modal.querySelector("#modal-troubleshooting-index"),
  troubleshooting: modal.querySelector("#modal-troubleshooting-list"),
  reflectionSection: modal.querySelector("#modal-reflection"),
  reflectionTitle: modal.querySelector("#modal-reflection-title"),
  reflectionCopy: modal.querySelector("#modal-reflection-copy"),
  story: modal.querySelector(".modal-story"),
  footer: modal.querySelector(".modal-footer"),
};

const buildGallery = (images) => {
  modalFields.gallery.replaceChildren();
  modalFields.gallery.dataset.imageCount = String(images.length);
  images.forEach((image) => {
    const figure = document.createElement("figure");
    const img = document.createElement("img");
    img.src = image.src;
    img.alt = image.alt;
    if (image.background === "blur") {
      figure.classList.add("has-blurred-backdrop");
      figure.style.setProperty("--shot-image", `url("${image.src}")`);
    } else if (image.background) {
      img.style.backgroundColor = image.background;
    }
    figure.append(img);
    if (image.placeholder) {
      const label = document.createElement("span");
      label.className = "shot-placeholder-label";
      label.textContent = "IMAGE PLACEHOLDER";
      figure.append(label);
    }
    modalFields.gallery.append(figure);
  });
};

let activeOtherProjects = [];

const buildOtherProjects = (items = []) => {
  activeOtherProjects = items;
  modalFields.otherProjects.replaceChildren(
    ...items.map((item, index) => {
      const article = document.createElement("article");
      const projectNumber = document.createElement("div");
      article.className = "other-project-card";
      projectNumber.className = "other-project-number";
      projectNumber.textContent = `${String(index + 1).padStart(2, "0")}.`;
      if (item.award) {
        const award = document.createElement("span");
        award.className = "other-project-award";
        award.textContent = item.award;
        projectNumber.append(award);
      }

      const mediaStack = document.createElement("div");
      mediaStack.className = "other-project-media-stack";
      const mediaItems = [
        { src: item.image, alt: item.alt },
        ...(item.screenshots || []),
      ];
      mediaStack.append(...mediaItems.map((media) => {
        const figure = document.createElement("figure");
        const backdrop = document.createElement("img");
        const image = document.createElement("img");
        backdrop.className = "other-project-image-backdrop";
        backdrop.src = media.src;
        backdrop.alt = "";
        backdrop.setAttribute("aria-hidden", "true");
        image.className = "other-project-image-foreground";
        image.src = media.src;
        image.alt = media.alt;
        figure.append(backdrop, image);
        return figure;
      }));

      const body = document.createElement("div");
      const eyebrow = document.createElement("p");
      const title = document.createElement("h4");
      const genre = document.createElement("p");
      const summary = document.createElement("p");
      const info = document.createElement("dl");
      const tags = document.createElement("ul");
      eyebrow.className = "eyebrow";
      eyebrow.textContent = item.eyebrow || `GAME ${String(index + 1).padStart(2, "0")}`;
      title.textContent = item.title;
      genre.className = "other-project-genre";
      genre.textContent = item.genre;
      summary.className = "other-project-summary";
      summary.textContent = item.summary;
      info.className = "other-project-info";
      info.append(...(item.info || []).flatMap(([label, value]) => {
        const term = document.createElement("dt");
        const description = document.createElement("dd");
        term.textContent = label;
        description.textContent = value;
        return [term, description];
      }));
      const features = item.features || [];
      if (features.length) {
        const featureTerm = document.createElement("dt");
        const featureDescription = document.createElement("dd");
        const featureNames = document.createElement("span");
        featureTerm.textContent = "구현 기능";
        featureDescription.className = "other-project-feature-cell";
        featureNames.textContent = features.map((feature) => feature.title).join(", ");
        featureDescription.append(featureNames);
        if (features.some((feature) => feature.media)) {
          const mediaButton = document.createElement("button");
          mediaButton.type = "button";
          mediaButton.className = "other-project-media-trigger";
          mediaButton.dataset.projectIndex = String(index);
          const mediaFeatures = features.filter((feature) => feature.media);
          mediaButton.textContent = mediaFeatures.every((feature) => feature.media.type === "video")
            ? "영상 보기"
            : "사진/영상 보기";
          featureDescription.append(mediaButton);
        }
        info.append(featureTerm, featureDescription);
      }
      tags.className = "tag-list";
      tags.setAttribute("aria-label", `${item.title} 사용 기술`);
      tags.append(...item.tech.map((tech) => {
        const tag = document.createElement("li");
        tag.textContent = tech;
        return tag;
      }));
      body.append(eyebrow, title, genre, summary, info);
      if (item.tech.length) body.append(tags);
      article.append(projectNumber, mediaStack, body);
      return article;
    }),
  );
};

const makeFeatureKeywords = (keywords = []) => {
  const list = document.createElement("span");
  list.className = "feature-keywords";
  list.setAttribute("role", "list");
  list.setAttribute("aria-label", "구현 키워드");
  list.append(...keywords.map((keyword) => {
    const chip = document.createElement("span");
    chip.setAttribute("role", "listitem");
    chip.textContent = keyword;
    return chip;
  }));
  return list;
};

const makeResultMediaButton = (media) => {
  const button = document.createElement("button");
  const mediaType = media.type || "video";
  button.type = "button";
  button.className = "feature-result-trigger";
  button.dataset.mediaType = mediaType;
  button.dataset.mediaSrc = media.src;
  button.dataset.mediaTitle = media.title;
  button.dataset.mediaAlt = media.alt || media.title || "";
  button.textContent = mediaType === "image" ? "결과 사진 보기" : "결과 영상 보기";
  button.setAttribute("aria-haspopup", "dialog");
  return button;
};

const makeImplementationButton = (index, type = "coreFeatures") => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "feature-implementation-trigger";
  button.dataset.implementationIndex = index;
  button.dataset.implementationType = type;
  button.textContent = type === "troubleshooting" ? "상세 해결 설명" : "상세 구현 설명";
  button.setAttribute("aria-haspopup", "dialog");
  return button;
};

const makeOutlineButton = (label, targetId, summary = "", keywords = []) => {
  const button = document.createElement("button");
  const title = document.createElement("span");
  button.type = "button";
  button.dataset.modalTarget = targetId;
  title.className = "outline-title";
  title.textContent = label;
  button.append(title);
  if (summary) {
    const description = document.createElement("span");
    description.className = "outline-summary";
    description.textContent = summary;
    button.append(description);
  }
  if (keywords.length) button.append(makeFeatureKeywords(keywords));
  return button;
};

const appendEmphasizedText = (target, copy, emphasis = []) => {
  copy = String(copy ?? "");
  const terms = [...new Set(emphasis)]
    .filter((term) => term && copy.includes(term))
    .sort((left, right) => right.length - left.length);
  if (!terms.length) {
    target.textContent = copy;
    return;
  }

  const escapedTerms = terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`(${escapedTerms.join("|")})`, "g");
  copy.split(pattern).forEach((part) => {
    if (!part) return;
    if (terms.includes(part)) {
      const strong = document.createElement("strong");
      strong.textContent = part;
      target.append(strong);
      return;
    }
    target.append(document.createTextNode(part));
  });
};

const MERMAID_MODULE_URL = "https://cdn.jsdelivr.net/npm/mermaid@11.12.0/dist/mermaid.esm.min.mjs";
const MERMAID_ELK_URL = "https://cdn.jsdelivr.net/npm/@mermaid-js/layout-elk@0.2.0/dist/mermaid-layout-elk.esm.min.mjs";
let mermaidModulePromise;
let mermaidElkPromise;
let mermaidRenderQueue = Promise.resolve();
let mermaidRenderIndex = 0;
let mermaidDiagramObserver;

const loadMermaid = () => {
  if (mermaidModulePromise) return mermaidModulePromise;
  mermaidModulePromise = import(MERMAID_MODULE_URL).then(({ default: mermaid }) => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      themeVariables: {
        darkMode: true,
        background: "#060a12",
        primaryColor: "#111a2e",
        primaryTextColor: "#edf2ff",
        primaryBorderColor: "#ffb75c",
        secondaryColor: "#17213a",
        secondaryTextColor: "#edf2ff",
        secondaryBorderColor: "#67d3ff",
        tertiaryColor: "#0b1020",
        tertiaryTextColor: "#edf2ff",
        lineColor: "#8ab7d6",
        textColor: "#edf2ff",
        mainBkg: "#111a2e",
        secondBkg: "#17213a",
        classText: "#edf2ff",
        noteBkgColor: "#191f2e",
        noteTextColor: "#ffe18c",
        fontFamily: "Arial, 'Noto Sans KR', sans-serif",
        fontSize: "16px",
        clusterBkg: "#0b1020",
        clusterBorder: "#67d3ff",
      },
      class: { useMaxWidth: false, nodeSpacing: 24, rankSpacing: 35, diagramPadding: 16 },
      flowchart: { nodeSpacing: 24, rankSpacing: 35, curve: "linear" },
      er: { useMaxWidth: false },
    });
    return mermaid;
  }).catch((error) => {
    mermaidModulePromise = undefined;
    throw error;
  });
  return mermaidModulePromise;
};

const makeMermaidIdentifier = (value, fallback) => {
  const identifier = value.replace(/[^A-Za-z0-9_]/g, "");
  return identifier && !/^\d/.test(identifier) ? identifier : fallback;
};

const makeMermaidSource = (diagram) => {
  const layoutHeader = diagram.routing === "elk"
    ? ["---", "config:", "  layout: elk", "  elk:", "    mergeEdges: false", "    nodePlacementStrategy: NETWORK_SIMPLEX", "    considerModelOrder: NONE", "    cycleBreakingStrategy: GREEDY", ...(diagram.edgeStyle === "linear" ? ["  flowchart:", "    curve: linear", "    nodeSpacing: 40", "    rankSpacing: 60", "  class:", "    nodeSpacing: 40", "    rankSpacing: 60"] : []), "---"]
    : [];
  if (diagram.source) return diagram.edgeStyle === "linear" ? [...layoutHeader, diagram.source.trim()].join("\n") : diagram.source.trim();

  const knownNodes = new Set(diagram.groups.flatMap((group) => group.nodes));
  const externalNodes = [...new Set(diagram.relations.flatMap(([from, , to]) => [from, to]))]
    .filter((node) => !knownNodes.has(node));
  const groups = externalNodes.length
    ? [...diagram.groups, { title: "Shared Contract", nodes: externalNodes }]
    : diagram.groups;
  const lines = ["classDiagram", `direction ${diagram.direction || "LR"}`];

  groups.forEach((group, index) => {
    const identifier = makeMermaidIdentifier(group.title, `Group${index + 1}`);
    const namespace = knownNodes.has(identifier) ? `${identifier}Layer${index + 1}` : identifier;
    lines.push(`namespace ${namespace} {`);
    group.nodes.forEach((node) => lines.push(`  class ${node}`));
    lines.push("}");
  });

  diagram.relations.forEach(([from, type, to, note]) => {
    const label = note ? ` : ${note.replaceAll(":", "·")}` : "";
    if (type === "inheritance") lines.push(`${to} <|-- ${from}${label}`);
    else if (type === "exchange") lines.push(`${from} <--> ${to}${label}`);
    else if (type === "implementation") lines.push(`${to} <|.. ${from}${label}`);
    else if (type === "composition") lines.push(`${from} --> ${to} : 포함${note ? ` · ${note.replaceAll(":", "·")}` : ""}`);
    else if (type === "aggregation") lines.push(`${from} --> ${to} : 집합${note ? ` · ${note.replaceAll(":", "·")}` : ""}`);
    else if (["dependency", "event", "data"].includes(type)) lines.push(`${from} ..> ${to}${label}`);
    else lines.push(`${from} --> ${to}${label}`);
  });
  const contributionColors = { personal: "#79dfba", shared: "#ffd578", existing: "#8fa8c4", engine: "#68778b" };
  (diagram.contributions || []).forEach(({ type, nodes }) => {
    lines.push(`classDef lsp_${type} fill:#101a28,stroke:${contributionColors[type]},color:#f1f5ff,stroke-width:2px`);
    lines.push(`cssClass "${nodes.join(",")}" lsp_${type}`);
  });
  (diagram.stereotypes || []).forEach(([node, stereotype]) => {
    lines.push(`<<${stereotype}>> ${node}`);
  });
  return [...layoutHeader, ...lines].join("\n");
};

const roundMermaidEdges = (diagram) => {
  diagram.querySelectorAll('path[data-edge="true"][data-points]').forEach((path) => {
    const points = JSON.parse(atob(path.dataset.points));
    if (points.length < 2) return;
    points[0] = path.getPointAtLength(0);
    points[points.length - 1] = path.getPointAtLength(path.getTotalLength());
    // Round only the routed corners; staying inside each segment preserves node clearance.
    const commands = [`M${points[0].x},${points[0].y}`];
    for (let index = 1; index < points.length - 1; index += 1) {
      const before = points[index - 1];
      const point = points[index];
      const after = points[index + 1];
      const incoming = Math.hypot(point.x - before.x, point.y - before.y);
      const outgoing = Math.hypot(after.x - point.x, after.y - point.y);
      if (!incoming || !outgoing) continue;
      const radius = Math.min(12, incoming / 3, outgoing / 3);
      const start = { x: point.x + (before.x - point.x) * radius / incoming, y: point.y + (before.y - point.y) * radius / incoming };
      const end = { x: point.x + (after.x - point.x) * radius / outgoing, y: point.y + (after.y - point.y) * radius / outgoing };
      commands.push(`L${start.x},${start.y} Q${point.x},${point.y} ${end.x},${end.y}`);
    }
    const end = points[points.length - 1];
    commands.push(`L${end.x},${end.y}`);
    path.setAttribute("d", commands.join(" "));
  });
};

const straightenMermaidEdges = (diagram, exactEndpoints = false) => {
  const svgNamespace = "http://www.w3.org/2000/svg";
  const attachExactMarker = (edge, attribute) => {
    const original = edge.getAttribute(attribute);
    if (!original) return;
    const kind = original.includes("extension") ? "inheritance" : original.includes("dependency") ? "dependency" : "arrow";
    const id = `${diagram.id}-exact-${kind}`;
    let defs = diagram.querySelector("defs");
    if (!defs) {
      defs = document.createElementNS(svgNamespace, "defs");
      diagram.prepend(defs);
    }
    if (!diagram.querySelector(`[id="${id}"]`)) {
      const marker = document.createElementNS(svgNamespace, "marker");
      const shape = document.createElementNS(svgNamespace, "path");
      marker.id = id;
      Object.entries({ viewBox: "-13 -8 14 16", refX: "0", refY: "0", markerWidth: "14", markerHeight: "16", markerUnits: "userSpaceOnUse", orient: "auto-start-reverse", overflow: "visible" }).forEach(([name, value]) => marker.setAttribute(name, value));
      shape.setAttribute("d", kind === "inheritance" ? "M0,0 L-12,-7 L-12,7 Z" : kind === "dependency" ? "M-9,-5 L0,0 L-9,5" : "M0,0 L-9,-5 L-9,5 Z");
      shape.setAttribute("fill", kind === "inheritance" ? "#060a12" : kind === "dependency" ? "none" : "#9db5cc");
      shape.setAttribute("stroke", "#9db5cc");
      shape.setAttribute("stroke-width", "1.2");
      marker.append(shape);
      defs.append(marker);
    }
    edge.setAttribute(attribute, `url(#${id})`);
  };
  diagram.querySelectorAll('path[data-edge="true"][data-points]').forEach((path) => {
    const points = JSON.parse(atob(path.dataset.points));
    if (points.length < 2) return;
    if (exactEndpoints) {
      // ELK's final boundary intersection can be less than a pixel beyond its last
      // waypoint. Native marker offsets can then make that segment point backwards.
      // Keep the boundary ports, remove tiny interior segments, and anchor each
      // arrow tip directly on its port instead of reusing the offset curve ends.
      const routed = [points[0]];
      for (let index = 1; index < points.length - 1; index += 1) {
        if (Math.hypot(points[index].x - routed.at(-1).x, points[index].y - routed.at(-1).y) >= 1) routed.push(points[index]);
      }
      const end = points.at(-1);
      while (routed.length > 1 && Math.hypot(end.x - routed.at(-1).x, end.y - routed.at(-1).y) < 1) routed.pop();
      routed.push(end);
      path.setAttribute("d", routed.map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`).join(" "));
      attachExactMarker(path, "marker-start");
      attachExactMarker(path, "marker-end");
      return;
    }
    // Preserve Mermaid's marker offsets and routing waypoints, without Bezier smoothing.
    points[0] = path.getPointAtLength(0);
    points[points.length - 1] = path.getPointAtLength(path.getTotalLength());
    path.setAttribute("d", points.map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`).join(" "));
  });
};

// Keep the overview's data-flow lanes fixed while retaining Mermaid's class boxes and arrow markers.
const placeUmlDataFlow = (svg, { positions, transmitter, receiver, returnTarget, processor, serverBesideClient, groups, relations }) => {
  const nodes = new Map();
  const stepX = 330;
  const stepY = 160;
  Object.entries(positions).forEach(([name, [column, row]]) => {
    const element = svg.querySelector(`.node[id^="classId-${name}-"]`);
    const box = element.getBBox();
    const x = column * stepX;
    const y = row * stepY;
    element.setAttribute("transform", `translate(${x}, ${y})`);
    nodes.set(name, { x: x + box.x, y: y + box.y, width: box.width, height: box.height });
  });
  groups.forEach(({ title, nodes: names }) => {
    const cluster = svg.querySelector(`.cluster[id="${makeMermaidIdentifier(title, "")}"]`);
    const boxes = names.map((name) => nodes.get(name));
    const left = Math.min(...boxes.map((box) => box.x)) - 28;
    const right = Math.max(...boxes.map((box) => box.x + box.width)) + 28;
    const top = Math.min(...boxes.map((box) => box.y)) - (title === "Unity Client" && !serverBesideClient ? 130 : 42);
    const bottom = Math.max(...boxes.map((box) => box.y + box.height)) + 28;
    const rect = cluster.querySelector(":scope > rect");
    Object.entries({ x: left, y: top, width: right - left, height: bottom - top }).forEach(([key, value]) => rect.setAttribute(key, value));
    const label = cluster.querySelector(".cluster-label");
    const text = document.createElementNS(svg.namespaceURI, "text");
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("fill", "#e9f3ff");
    text.textContent = title;
    label.replaceChildren(text);
    label.setAttribute("transform", `translate(${(left + right) / 2}, ${top - 12})`);
  });
  const port = (name, side) => {
    const box = nodes.get(name);
    return {
      left: [box.x, box.y + box.height / 2],
      right: [box.x + box.width, box.y + box.height / 2],
      top: [box.x + box.width / 2, box.y],
      topRight: [box.x + box.width * .8, box.y],
      bottom: [box.x + box.width / 2, box.y + box.height],
    }[side];
  };
  const connect = (from, to, sides, via = [], labelSegment = 0, labelOffset = -16, labelFraction = .5) => {
    const path = svg.querySelector(`path[data-edge][id^="id_${from}_${to}_"]`);
    const label = svg.querySelector(`g.edgeLabel > g.label[data-id="${path.id}"]`).parentElement;
    const points = [port(from, sides[0]), ...via, port(to, sides[1])];
    path.setAttribute("d", points.map(([x, y], index) => `${index ? "L" : "M"}${x},${y}`).join(" "));
    const [a, b] = points.slice(labelSegment, labelSegment + 2);
    const vertical = a[0] === b[0];
    const labelWidth = label.getBBox().width;
    label.setAttribute("transform", `translate(${a[0] + (b[0] - a[0]) * labelFraction + (vertical ? labelWidth / 2 + 14 : 0)}, ${a[1] + (b[1] - a[1]) * labelFraction + (vertical ? 0 : labelOffset)})`);
  };
  const special = new Set([
    "NetworkClient:Session", receiver + ":" + transmitter, "ServerPacketMethod:Queries", "ServerPacketMethod:Session",
    receiver + ":" + returnTarget, processor + ":Session", "ServerContentFiles:MapManager", "EverWindEditors:ServerContentFiles", "Queries:DBManager",
  ]);
  relations.forEach(([from, , to]) => {
    if (!special.has(from + ":" + to)) connect(from, to, ["right", "left"]);
  });
  if (serverBesideClient) {
    const client = port("NetworkClient", "top");
    const session = port("Session", "top");
    connect("NetworkClient", "Session", ["top", "top"], [[client[0], -180], [session[0], -180]], 1);
    connect("Queries", "DBManager", ["bottom", "top"], [], 0, -16, .3);
  } else {
    connect("NetworkClient", "Session", ["bottom", "top"]);
    connect("Queries", "DBManager", ["right", "left"]);
  }
  if (returnTarget) {
    connect(receiver, returnTarget, ["bottom", "top"]);
  } else {
    const receiverTop = port(receiver, "top");
    const senderTop = port(transmitter, "top");
    connect(receiver, transmitter, ["top", "top"], [[receiverTop[0], -110], [senderTop[0], -110]], 1);
  }
  connect("ServerPacketMethod", "Queries", ["bottom", "top"]);
  const authentication = port("ServerPacketMethod", "top");
  const sessionTop = port("Session", "topRight");
  const authenticationY = authentication[1] - 104;
  connect("ServerPacketMethod", "Session", ["top", "topRight"], [[authentication[0], authenticationY], [sessionTop[0], authenticationY]], 1);
  const result = port(processor, "bottom");
  const sessionBottom = port("Session", "bottom");
  const returnNodes = serverBesideClient ? groups.find(({ title }) => title === "C++ IOCP Server").nodes.map((name) => nodes.get(name)) : [...nodes.values()];
  const returnY = Math.max(...returnNodes.map(({ y, height }) => y + height)) + 78;
  connect(processor, "Session", ["bottom", "bottom"], [
    [result[0], returnY], [sessionBottom[0], returnY],
  ], 1, 22);
  if (nodes.has("EverWindEditors")) {
    connect("EverWindEditors", "ServerContentFiles", ["bottom", "top"]);
    const files = port("ServerContentFiles", "bottom");
    const map = port("MapManager", "top");
    const contentY = Math.max(files[1] + 24, map[1] - 12);
    connect("ServerContentFiles", "MapManager", ["bottom", "top"], [[files[0], contentY], [map[0], contentY]], 1);
  }
};

const renderMermaidCanvas = async (canvas) => {
  if (!canvas.isConnected || !canvas.closest("dialog")?.open) return;
  if (canvas.dataset.rendered === "true" || canvas.dataset.rendering === "true") return;
  canvas.dataset.rendering = "true";
  canvas.classList.remove("is-render-error");
  canvas.classList.add("is-loading");
  canvas.setAttribute("aria-busy", "true");

  try {
    const mermaid = await loadMermaid();
    if (canvas.dataset.routing === "elk") {
      mermaidElkPromise ||= import(MERMAID_ELK_URL).then(({ default: layouts }) => {
        mermaid.registerLayoutLoaders(layouts);
      }).catch((error) => {
        mermaidElkPromise = undefined;
        throw error;
      });
      await mermaidElkPromise;
    }
    await document.fonts.ready;
    const { svg, bindFunctions } = await mermaid.render(
      `everwind-mermaid-${++mermaidRenderIndex}`,
      canvas.dataset.mermaidSource,
      canvas,
    );
    canvas.innerHTML = svg;
    if (canvas.dataset.edgeStyle === "linear") straightenMermaidEdges(canvas.querySelector("svg"), canvas.dataset.exactEndpoints === "true");
    // Place namespace labels above the outline and include them in the fitted SVG bounds.
    canvas.querySelectorAll(".cluster").forEach((cluster) => {
      const rect = cluster.querySelector(":scope > rect");
      const label = cluster.querySelector(":scope > .cluster-label");
      if (!rect) return;
      rect.style.setProperty("stroke", "#67d3ff", "important");
      rect.style.setProperty("stroke-width", "1.5px", "important");
      if (!label) return;
      // Reuse part of the old internal title space so adjacent namespace labels do not overlap.
      const titleInset = 16;
      rect.setAttribute("y", Number(rect.getAttribute("y")) + titleInset);
      rect.setAttribute("height", Number(rect.getAttribute("height")) - titleInset);
      const labelBounds = label.getBBox();
      const x = Number(rect.getAttribute("x")) + (Number(rect.getAttribute("width")) - labelBounds.width) / 2;
      const y = Number(rect.getAttribute("y")) - labelBounds.height - 8;
      label.setAttribute("transform", `translate(${x}, ${y})`);
    });
    const diagram = canvas.querySelector("svg");
    if (canvas.dataset.dataFlowLayout) placeUmlDataFlow(diagram, JSON.parse(canvas.dataset.dataFlowLayout));
    // Fit the finished diagram after namespace labels and any fixed layout are applied.
    const bounds = diagram.getBBox();
    // Mermaid can place edge markers and HTML labels just outside getBBox().
    // A generous viewBox gutter keeps those details visible at every scale.
    const padding = 64;
    diagram.setAttribute("viewBox", `${bounds.x - padding} ${bounds.y - padding} ${bounds.width + padding * 2} ${bounds.height + padding * 2}`);
    diagram.setAttribute("width", bounds.width + padding * 2);
    diagram.setAttribute("height", bounds.height + padding * 2);
    diagram.setAttribute("role", "img");
    diagram.setAttribute("aria-label", canvas.closest("figure").querySelector("figcaption").firstChild.textContent);
    diagram.setAttribute("preserveAspectRatio", "xMidYMid meet");
    bindFunctions?.(canvas);
    canvas.dataset.rendered = "true";
    const zoomTrigger = canvas.closest("figure").querySelector(".uml-zoom-trigger");
    if (zoomTrigger) zoomTrigger.disabled = false;
    canvas.classList.remove("is-loading");
    canvas.removeAttribute("aria-busy");
  } catch (error) {
    canvas.classList.remove("is-loading");
    canvas.classList.add("is-render-error");
    canvas.removeAttribute("aria-busy");
    const message = document.createElement("p");
    const retry = document.createElement("button");
    message.textContent = "다이어그램을 불러오지 못했습니다.";
    retry.type = "button";
    retry.className = "mermaid-retry";
    retry.textContent = "다시 불러오기";
    retry.addEventListener("click", () => queueMermaidRender(canvas));
    canvas.replaceChildren(message, retry);
    console.error("Mermaid diagram render failed", error);
  } finally {
    delete canvas.dataset.rendering;
    canvas.classList.remove("is-loading");
    canvas.removeAttribute("aria-busy");
  }
};

const queueMermaidRender = (canvas) => {
  mermaidRenderQueue = mermaidRenderQueue
    .then(() => renderMermaidCanvas(canvas))
    .catch(() => undefined);
};

const observeMermaidDiagrams = (root = designModal) => {
  mermaidDiagramObserver?.disconnect();
  const canvases = [...root.querySelectorAll(".mermaid-canvas")];
  if (!("IntersectionObserver" in window)) {
    canvases.forEach(queueMermaidRender);
    return;
  }
  mermaidDiagramObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      mermaidDiagramObserver.unobserve(entry.target);
      queueMermaidRender(entry.target);
    });
  }, { root, rootMargin: "420px 0px", threshold: 0.01 });
  canvases.forEach((canvas) => mermaidDiagramObserver.observe(canvas));
};

const makeKeywordList = (keywords = []) => {
  const list = document.createElement("ul");
  list.className = "design-keywords";
  list.append(...keywords.map((keyword) => {
    const item = document.createElement("li");
    item.textContent = keyword;
    return item;
  }));
  return list;
};

const makeSystemFlow = (steps = []) => {
  const flow = document.createElement("div");
  flow.className = "system-flow";
  flow.append(...steps.flatMap((step, index) => {
    const node = document.createElement("span");
    node.className = "system-flow-node";
    node.textContent = step;
    if (index === steps.length - 1) return [node];
    const arrow = document.createElement("span");
    arrow.className = "system-flow-arrow";
    arrow.textContent = "→";
    arrow.setAttribute("aria-hidden", "true");
    return [node, arrow];
  }));
  return flow;
};

const makeUmlDiagram = (diagram) => {
  const figure = document.createElement("figure");
  const caption = document.createElement("figcaption");
  const canvas = document.createElement("div");
  const loading = document.createElement("span");
  figure.className = "uml-diagram";
  if (diagram.presentation === "compact-spawn") figure.classList.add("is-compact-spawn");
  if (diagram.kind === "er") figure.classList.add("is-er-diagram");
  caption.textContent = diagram.title;
  canvas.className = "mermaid-canvas";
  canvas.dataset.mermaidSource = makeMermaidSource(diagram);
  if (diagram.dataFlowLayout) canvas.dataset.dataFlowLayout = JSON.stringify({ ...diagram.dataFlowLayout, groups: diagram.groups, relations: diagram.relations });
  if (diagram.routing) canvas.dataset.routing = diagram.routing;
  if (diagram.edgeStyle) canvas.dataset.edgeStyle = diagram.edgeStyle;
  if (diagram.exactEndpoints) canvas.dataset.exactEndpoints = "true";
  loading.className = "mermaid-loading";
  loading.textContent = "다이어그램 준비 중";
  canvas.append(loading);
  figure.append(caption, canvas);
  if (diagram.contributions?.length) {
    const legend = document.createElement("ul");
    legend.className = "uml-contribution-legend";
    diagram.contributions.forEach(({ type, label }) => {
      const item = document.createElement("li");
      item.dataset.contribution = type;
      item.textContent = label;
      legend.append(item);
    });
    figure.insertBefore(legend, canvas);
    if (diagram.contributionNote) {
      const note = document.createElement("p");
      note.className = "uml-contribution-note";
      note.textContent = diagram.contributionNote;
      figure.append(note);
    }
  }
  if (diagram.zoomable) {
    const footer = document.createElement("div");
    const trigger = document.createElement("button");
    footer.className = "uml-diagram-actions";
    trigger.className = "uml-zoom-trigger";
    trigger.type = "button";
    trigger.disabled = true;
    trigger.textContent = "확대하기";
    trigger.setAttribute("aria-haspopup", "dialog");
    footer.append(trigger);
    figure.append(footer);
  }
  return figure;
};

let umlZoomIndex = 0;
let umlZoomFitScale = 1;
let umlZoomRenderedScale = 1;
let umlZoomPan = { x: 0, y: 0 };
let umlZoomDrag;

const getUmlZoomScale = () => umlZoomFitScale * (2 ** (Number(umlZoomScale.value) / 100));

const renderUmlZoomView = () => {
  const diagram = umlZoomCanvas.querySelector("svg");
  if (!diagram) return;
  const scale = getUmlZoomScale();
  const { width, height } = diagram.viewBox.baseVal;
  diagram.style.setProperty("--uml-width", `${width * scale}px`);
  diagram.style.setProperty("--uml-height", `${height * scale}px`);
  umlZoomCanvas.style.transform = `translate(${umlZoomPan.x}px, ${umlZoomPan.y}px)`;
  umlZoomRenderedScale = scale;
  const level = Number(umlZoomScale.value);
  umlZoomValue.value = level === 0 ? "0% · 전체" : `${level > 0 ? "+" : ""}${level}%`;
};

const updateUmlZoomScale = (anchor = { x: umlZoomViewport.clientWidth / 2, y: umlZoomViewport.clientHeight / 2 }) => {
  const ratio = getUmlZoomScale() / umlZoomRenderedScale;
  // Keep the diagram point under the cursor fixed while changing scale.
  umlZoomPan.x = anchor.x - (anchor.x - umlZoomPan.x) * ratio;
  umlZoomPan.y = anchor.y - (anchor.y - umlZoomPan.y) * ratio;
  renderUmlZoomView();
};

const stopUmlZoomDrag = () => {
  if (umlZoomDrag && umlZoomViewport.hasPointerCapture(umlZoomDrag.id)) {
    umlZoomViewport.releasePointerCapture(umlZoomDrag.id);
  }
  umlZoomDrag = undefined;
  umlZoomViewport.classList.remove("is-dragging");
};

const closeUmlZoom = () => {
  stopUmlZoomDrag();
  if (umlZoomModal.open) umlZoomModal.close();
};

const fitUmlZoom = () => {
  const diagram = umlZoomCanvas.querySelector("svg");
  if (!diagram) return;
  const { width, height } = diagram.viewBox.baseVal;
  const gutter = Math.max(24, Math.min(56, umlZoomViewport.clientWidth * .035));
  umlZoomFitScale = Math.max(.001, Math.min(
    (umlZoomViewport.clientWidth - gutter * 2) / width,
    (umlZoomViewport.clientHeight - gutter * 2) / height,
  ));
  umlZoomScale.value = "0";
  umlZoomRenderedScale = umlZoomFitScale;
  umlZoomPan = {
    x: (umlZoomViewport.clientWidth - width * umlZoomFitScale) / 2,
    y: (umlZoomViewport.clientHeight - height * umlZoomFitScale) / 2,
  };
  renderUmlZoomView();
};

document.addEventListener("click", (event) => {
  const trigger = event.target.closest(".uml-zoom-trigger");
  if (!trigger) return;
  const source = trigger.closest("figure").querySelector(".mermaid-canvas > svg");
  if (!source) return;
  const diagram = source.cloneNode(true);
  // A second inline SVG needs distinct IDs for its styles, nodes and arrow markers.
  const elements = [diagram, ...diagram.querySelectorAll("[id]")];
  const prefix = `uml-zoom-${++umlZoomIndex}-`;
  const ids = new Map(elements.filter((node) => node.id).map((node) => [node.id, prefix + node.id]));
  const orderedIds = [...ids].sort(([left], [right]) => right.length - left.length);
  diagram.querySelectorAll("style").forEach((style) => {
    orderedIds.forEach(([id, replacement]) => {
      style.textContent = style.textContent.replaceAll(`#${id}`, `#${replacement}`);
    });
  });
  [diagram, ...diagram.querySelectorAll("*")].forEach((node) => {
    [...node.attributes].forEach((attribute) => {
      let value = attribute.value.replace(/url\(#([^)]+)\)/g, (match, id) => ids.has(id) ? `url(#${ids.get(id)})` : match);
      if (attribute.name === "id") value = ids.get(value) || value;
      else if (value.startsWith("#") && ids.has(value.slice(1))) value = `#${ids.get(value.slice(1))}`;
      node.setAttribute(attribute.name, value);
    });
  });
  umlZoomModal.querySelector("#uml-zoom-title").textContent = source.getAttribute("aria-label");
  umlZoomCanvas.replaceChildren(diagram);
  umlZoomScale.value = "0";
  umlZoomFitScale = 1;
  umlZoomRenderedScale = 1;
  umlZoomPan = { x: 0, y: 0 };
  umlZoomModal.showModal();
  window.requestAnimationFrame(fitUmlZoom);
  umlZoomClose.focus();
});

umlZoomScale.addEventListener("input", () => updateUmlZoomScale());
umlZoomViewport.addEventListener("wheel", (event) => {
  if (!umlZoomCanvas.querySelector("svg")) return;
  event.preventDefault();
  const bounds = umlZoomViewport.getBoundingClientRect();
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? umlZoomViewport.clientHeight : 1;
  const delta = Math.max(-240, Math.min(240, event.deltaY * unit));
  const current = Number(umlZoomScale.value);
  let next = current + Math.round(-delta * .22);
  if (next === current && delta) next += delta < 0 ? 1 : -1;
  umlZoomScale.value = String(Math.max(Number(umlZoomScale.min), Math.min(Number(umlZoomScale.max), next)));
  updateUmlZoomScale({ x: event.clientX - bounds.left, y: event.clientY - bounds.top });
}, { passive: false });
umlZoomViewport.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || umlZoomDrag || !umlZoomCanvas.querySelector("svg")) return;
  event.preventDefault();
  umlZoomViewport.focus({ preventScroll: true });
  umlZoomDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, panX: umlZoomPan.x, panY: umlZoomPan.y };
  umlZoomViewport.setPointerCapture(event.pointerId);
  umlZoomViewport.classList.add("is-dragging");
});
umlZoomViewport.addEventListener("pointermove", (event) => {
  if (umlZoomDrag?.id !== event.pointerId) return;
  umlZoomPan = { x: umlZoomDrag.panX + event.clientX - umlZoomDrag.x, y: umlZoomDrag.panY + event.clientY - umlZoomDrag.y };
  renderUmlZoomView();
});
umlZoomViewport.addEventListener("pointerup", (event) => {
  if (umlZoomDrag?.id === event.pointerId) stopUmlZoomDrag();
});
umlZoomViewport.addEventListener("pointercancel", stopUmlZoomDrag);
umlZoomViewport.addEventListener("lostpointercapture", stopUmlZoomDrag);
umlZoomViewport.addEventListener("dragstart", (event) => event.preventDefault());
umlZoomViewport.addEventListener("keydown", (event) => {
  const movement = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[event.key];
  if (!movement) return;
  event.preventDefault();
  umlZoomPan.x += movement[0];
  umlZoomPan.y += movement[1];
  renderUmlZoomView();
});
umlZoomModal.querySelector("#uml-zoom-fit").addEventListener("click", fitUmlZoom);
window.addEventListener("resize", () => {
  if (umlZoomModal.open && Number(umlZoomScale.value) === 0) window.requestAnimationFrame(fitUmlZoom);
});
umlZoomClose.addEventListener("click", closeUmlZoom);
umlZoomModal.addEventListener("click", (event) => {
  if (event.target === umlZoomModal) closeUmlZoom();
});
umlZoomModal.addEventListener("close", () => umlZoomCanvas.replaceChildren());
umlZoomModal.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeUmlZoom();
});

const makeDesignTocButton = (number, label, targetId, level = "root") => {
  const item = document.createElement("li");
  const button = document.createElement("button");
  const index = document.createElement("span");
  const title = document.createElement("span");
  if (level === "feature") item.className = "is-nested";
  if (level === "domain") item.className = "is-nested is-domain";
  if (level === "deep") item.className = "is-nested is-deep";
  button.type = "button";
  button.dataset.designTarget = targetId;
  index.textContent = number;
  title.textContent = label;
  button.append(index, title);
  item.append(button);
  return item;
};

const makeDecisionList = (items = [], className = "design-decision-list", emphasis = []) => {
  const list = document.createElement("dl");
  list.className = className;
  list.append(...items.flatMap(([label, copy]) => {
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    appendEmphasizedText(description, copy, emphasis);
    return [term, description];
  }));
  return list;
};

const makeLimitations = (copy) => {
  const section = document.createElement("aside");
  const title = document.createElement("strong");
  const description = document.createElement("p");
  section.className = "design-tradeoff";
  title.textContent = "한계점과 개선점";
  description.textContent = copy;
  section.append(title, description);
  return section;
};

const makeImplementationSection = (feature, number, id) => {
  const section = document.createElement("section");
  const header = document.createElement("header");
  const featureNumber = document.createElement("span");
  const headingGroup = document.createElement("div");
  const heading = document.createElement("h5");
  const copy = document.createElement("p");
  section.className = "technical-feature";
  section.id = id;
  featureNumber.className = "technical-feature-number";
  featureNumber.textContent = number;
  heading.textContent = feature.title;
  headingGroup.append(heading);
  if (feature.summary) {
    appendEmphasizedText(copy, feature.summary, feature.emphasis);
    headingGroup.append(copy);
  }
  header.append(featureNumber, headingGroup);
  section.append(header, makeDecisionList(feature.details, "design-decision-list", feature.emphasis));
  if (feature.sources?.length) {
    const sources = document.createElement("nav");
    sources.className = "implementation-sources";
    sources.setAttribute("aria-label", "구현 근거 커밋");
    feature.sources.forEach(({ label, url }) => {
      const link = document.createElement("a");
      link.textContent = label;
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      sources.append(link);
    });
    section.append(sources);
  }
  if (feature.media) section.append(makeResultMediaButton(feature.media));
  if (feature.diagram) section.append(makeUmlDiagram(feature.diagram));
  if (feature.tradeoff) section.append(makeLimitations(feature.tradeoff));
  return section;
};

const makeFeatureImplementation = (feature, index) => {
  const article = document.createElement("article");
  const header = document.createElement("header");
  const number = document.createElement("span");
  const headingGroup = document.createElement("div");
  const title = document.createElement("h4");
  const intent = document.createElement("p");
  const context = document.createElement("div");
  const problem = document.createElement("section");
  const problemLabel = document.createElement("p");
  const problemCopy = document.createElement("p");
  const result = document.createElement("section");
  const resultLabel = document.createElement("p");
  const resultCopy = document.createElement("p");
  const implementationBlocks = document.createElement("div");
  article.className = "design-feature-card";
  article.id = `design-feature-${index + 1}`;
  number.textContent = String(index + 1).padStart(2, "0");
  title.textContent = feature.title;
  intent.textContent = feature.intent;
  headingGroup.append(title, intent);
  header.append(number, headingGroup);
  problemLabel.className = "eyebrow";
  problemLabel.textContent = feature.problemLabel || "해결하려는 문제";
  appendEmphasizedText(problemCopy, feature.problem, feature.problemEmphasis || feature.keywords);
  problem.append(problemLabel, problemCopy);
  resultLabel.className = "eyebrow";
  resultLabel.textContent = feature.resultLabel || "구현 결과";
  appendEmphasizedText(resultCopy, feature.result, feature.resultEmphasis || feature.keywords);
  result.append(resultLabel, resultCopy);
  context.className = "design-context-grid";
  context.append(problem, result);
  implementationBlocks.className = "implementation-block-list";
  implementationBlocks.append(
    ...[{
      title: feature.diagram?.title || "구현 구조",
      details: feature.decisions,
      diagram: feature.diagram,
      emphasis: feature.keywords,
      sources: feature.sources,
    }, ...(feature.implementationSections || [])].map((section, sectionIndex) => makeImplementationSection(
      section,
      `${String(index + 1).padStart(2, "0")}.${sectionIndex + 1}`,
      `design-feature-${index + 1}-detail-${sectionIndex + 1}`,
    )),
  );
  article.append(
    header,
    makeKeywordList(feature.keywords),
    context,
    implementationBlocks,
  );
  if (feature.tradeoff) article.append(makeLimitations(feature.tradeoff));
  return article;
};

const makeArchitectureDetailList = (items = [], label = "기능별 상세 UML") => {
  if (!items.length) return null;
  const list = document.createElement("div");
  const heading = document.createElement("h6");
  list.className = "architecture-detail-list";
  heading.textContent = label;
  list.append(heading);
  items.forEach((item, index) => {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    const number = document.createElement("span");
    const copy = document.createElement("span");
    const title = document.createElement("strong");
    const description = document.createElement("small");
    const panel = document.createElement("div");
    details.className = "architecture-detail";
    number.textContent = String(index + 1).padStart(2, "0");
    title.textContent = item.title;
    description.textContent = item.summary || "구현 구조를 UML로 확인합니다.";
    copy.append(title, description);
    summary.append(number, copy);
    panel.className = "architecture-detail-panel";
    panel.append(makeUmlDiagram(item.diagram));
    details.append(summary, panel);
    details.addEventListener("toggle", () => {
      if (details.open) details.querySelectorAll(".mermaid-canvas").forEach(queueMermaidRender);
    });
    list.append(details);
  });
  return list;
};

const buildDesignDocument = (documentData) => {
  designFields.kicker.textContent = documentData.kicker;
  designFields.title.textContent = documentData.title;
  designFields.summary.textContent = documentData.summary;
  designFields.keywords.replaceChildren(...makeKeywordList(documentData.keywords).children);
  designFields.keywords.hidden = !documentData.keywords?.length;
  designFields.systemFlow.replaceChildren(...makeSystemFlow(documentData.systemFlow).children);
  designFields.systemFlow.hidden = !(documentData.systemFlow || []).length;
  designFields.overallDiagram.replaceChildren();
  if (documentData.diagram) designFields.overallDiagram.append(makeUmlDiagram(documentData.diagram));
  designFields.overallDiagram.hidden = !documentData.diagram;
  const architectureOnly = documentData.architectureOnly === true;
  designToc.replaceChildren(
    makeDesignTocButton("00", architectureOnly ? "시스템 개요" : "문서 개요", "design-intro"),
    makeDesignTocButton("01", architectureOnly ? "Client · Server · DB 구조" : "분야 & 기능별 상세 기술 문서", "design-technical-docs"),
    ...documentData.technicalDocs.flatMap((documentItem, index) => [
      makeDesignTocButton(
        `01-${index + 1}`,
        documentItem.label,
        `design-doc-${documentItem.id}`,
        "domain",
      ),
      ...(!architectureOnly ? (documentItem.features || []).map((feature, featureIndex) => makeDesignTocButton(
        `01-${index + 1}.${featureIndex + 1}`,
        feature.title,
        `design-doc-${documentItem.id}-${featureIndex + 1}`,
        "deep",
      )) : []),
    ]),
  );

  technicalDocumentList.replaceChildren(...documentData.technicalDocs.map((documentItem, index) => {
    const article = document.createElement("article");
    const header = document.createElement("header");
    const number = document.createElement("span");
    const headingGroup = document.createElement("div");
    const label = document.createElement("p");
    const title = document.createElement("h4");
    const summary = document.createElement("p");
    const architectureTitle = document.createElement("h5");
    const architectureSection = document.createElement("section");
    const featureTitle = document.createElement("h5");
    const featureSection = document.createElement("section");
    const featureList = document.createElement("div");
    article.className = "technical-document";
    article.id = `design-doc-${documentItem.id}`;
    number.textContent = `01-${index + 1}`;
    label.className = "eyebrow";
    label.textContent = documentItem.label;
    title.textContent = documentItem.title;
    summary.textContent = documentItem.summary;
    summary.hidden = !documentItem.summary;
    headingGroup.append(label, title, summary);
    header.append(number, headingGroup);
    architectureTitle.textContent = documentItem.architectureTitle
      || (documentItem.id === "database" ? "월드 스폰 데이터 경계" : "분야 전체 구조");
    featureTitle.textContent = "기능별 구현";
    architectureSection.className = "technical-document-section is-architecture";
    featureSection.className = "technical-document-section is-features";
    featureList.className = "technical-feature-list";
    featureList.append(...(documentItem.features || []).map((feature, featureIndex) => makeImplementationSection(
      feature,
      `01-${index + 1}.${featureIndex + 1}`,
      `design-doc-${documentItem.id}-${featureIndex + 1}`,
    )));
    architectureSection.append(architectureTitle, makeUmlDiagram(documentItem.diagram));
    const architectureDetails = makeArchitectureDetailList(documentItem.architectureDetails);
    if (architectureDetails) architectureSection.append(architectureDetails);
    featureSection.append(featureTitle, featureList);
    article.append(header);
    if (documentItem.keywords?.length) article.append(makeKeywordList(documentItem.keywords));
    article.append(architectureSection);
    if (!architectureOnly) {
      article.append(featureSection);
      if (documentItem.tradeoff) article.append(makeLimitations(documentItem.tradeoff));
    }
    return article;
  }));
};

const makeInlineVisualExplanation = (feature, implementation, project) => {
  const visual = feature.visual;
  const content = document.createElement("div");
  const brief = document.createElement(visual.problem ? "div" : "p");
  const pair = document.createElement("div");
  const summary = document.createElement("figure");
  const image = document.createElement("img");
  content.className = "lsp-inline-explanation";
  if (visual.problem) {
    brief.className = "lsp-troubleshooting-summary";
    [["문제 상황", visual.problem], [visual.solutionLabel || "해결 방법", visual.solution]].forEach(([label, copy]) => {
      const block = document.createElement("section");
      const heading = document.createElement("h5");
      const description = document.createElement("p");
      heading.textContent = label;
      description.className = "lsp-feature-brief";
      appendEmphasizedText(description, copy, visual.keywords);
      block.append(heading, description);
      brief.append(block);
    });
  } else {
    brief.className = "lsp-feature-brief";
    appendEmphasizedText(brief, visual.brief, visual.keywords);
  }
  pair.className = "lsp-visual-pair";
  summary.className = "lsp-summary-figure";
  if (feature.explainer) summary.classList.add("topic-explainer");
  const imageSource = visual.src || (visual.key ? `assets/gep/explainers/${visual.key}.png` : null);
  if (imageSource) image.src = imageSource;
  image.alt = visual.alt;
  image.loading = "lazy";
  image.decoding = "async";
  image.width = 1536;
  image.height = 1024;
  summary.append(image);
  if (imageSource) pair.append(summary);
  content.append(brief);
  if (feature.aiStory) {
    const story = document.createElement("section");
    const heading = document.createElement("h5");
    const narrative = document.createElement("p");
    story.className = "topic-ai-story";
    heading.textContent = "AI 활용 과정";
    narrative.className = "lsp-feature-brief";
    narrative.textContent = feature.aiStory;
    story.append(heading, narrative);
    content.append(story);
  }
  content.append(pair);
  const media = feature.media || feature.video || feature.resultMedia;
  if (media?.src) {
    const result = document.createElement("figure");
    const isImage = media.type === "image";
    const asset = document.createElement(isImage ? "img" : "video");
    const title = document.createElement("figcaption");
    result.className = "lsp-inline-result";
    title.textContent = isImage ? (media.title || "결과 화면") : "결과 영상";
    asset.src = media.src;
    if (isImage) {
      asset.alt = media.title || `${feature.title} 관련 플레이 화면`;
      asset.loading = "lazy";
      asset.decoding = "async";
    } else {
      asset.controls = true;
      asset.loop = true;
      asset.playsInline = true;
      asset.preload = "none";
      asset.poster = media.poster || project.resultPoster || "assets/gep/gep-gameplay.png";
      asset.setAttribute("aria-label", media.title || `${feature.title} 결과 영상`);
    }
    result.append(title, asset);
    pair.append(result);
  }
  if (feature.comparisonMedia) pair.append(makeGraphicsComparison(feature.comparisonMedia));
  pair.classList.toggle("has-paired-media", pair.children.length > 1);
  pair.hidden = pair.children.length === 0;
  if (implementation) {
    const details = document.createElement("details");
    const toggle = document.createElement("summary");
    const label = document.createElement("span");
    const hint = document.createElement("small");
    const icon = document.createElement("span");
    const panel = document.createElement("div");
    const sections = document.createElement("div");
    const id = `lsp-detail-${visual.key}`;
    details.className = "lsp-implementation-collapse";
    label.textContent = "상세 구현";
    hint.textContent = implementation.diagram || implementation.flowDiagram ? "설계 의도 · 설계 방식 · UML" : "설계 의도 · 설계 방식";
    icon.className = "collapse-chevron";
    icon.setAttribute("aria-hidden", "true");
    toggle.append(label, hint, icon);
    panel.className = "lsp-implementation-panel";
    sections.className = "implementation-block-list";
    const context = document.createElement("div");
    const intentSection = document.createElement("section");
    const methodSection = document.createElement("section");
    const intentHeading = document.createElement("h5");
    const methodHeading = document.createElement("h5");
    const intentCopy = document.createElement("p");
    context.className = "lsp-design-context";
    intentHeading.textContent = "설계 의도";
    methodHeading.textContent = "설계 방식";
    appendEmphasizedText(intentCopy, implementation.intent, implementation.keywords);
    intentSection.append(intentHeading, intentCopy);
    methodSection.append(methodHeading, makeDecisionList(implementation.decisions, "design-decision-list", implementation.keywords));
    context.append(intentSection, methodSection);
    const popupKeywords = new Set(feature.keywords || feature.emphasis || []);
    const detailKeywords = (implementation.keywords || []).filter((keyword) => !popupKeywords.has(keyword));
    if (detailKeywords.length) panel.append(makeKeywordList(detailKeywords));
    panel.append(context);
    if (implementation.flowDiagram) panel.append(makeUmlDiagram(implementation.flowDiagram));
    if (implementation.diagram) panel.append(makeUmlDiagram(implementation.diagram));
    if (implementation.sources?.length) {
      const sources = document.createElement("nav");
      sources.className = "implementation-sources";
      sources.setAttribute("aria-label", "구현 근거 커밋");
      implementation.sources.forEach(({ label, url }) => {
        const link = document.createElement("a");
        link.textContent = label;
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        sources.append(link);
      });
      panel.append(sources);
    }
    if (implementation.implementationSections?.length) {
      sections.append(...implementation.implementationSections.map((block, index) => makeImplementationSection(block, String(index + 1).padStart(2, "0"), `${id}-${index + 1}`)));
      panel.append(sections);
    }
    if (implementation.tradeoff) panel.append(makeLimitations(implementation.tradeoff));
    details.append(toggle, panel);
    details.addEventListener("toggle", () => {
      if (details.open) details.querySelectorAll(".mermaid-canvas").forEach(queueMermaidRender);
    });
    content.append(details);
  }
  return content;
};

const makeGraphicsPlaceholder = (label, copy, phase) => {
  const figure = document.createElement("figure");
  const screen = document.createElement("div");
  const badge = document.createElement("span");
  const geometry = document.createElement("div");
  const note = document.createElement("span");
  const caption = document.createElement("figcaption");
  figure.className = `rpg-comparison-frame is-${phase}`;
  screen.className = "rpg-dummy-screen";
  screen.setAttribute("role", "img");
  screen.setAttribute("aria-label", `${label} 더미 화면. 실제 실행 결과가 아닙니다.`);
  badge.className = "rpg-comparison-label";
  badge.textContent = label;
  geometry.className = "rpg-dummy-geometry";
  geometry.setAttribute("aria-hidden", "true");
  for (let index = 0; index < 3; index += 1) geometry.append(document.createElement("i"));
  note.className = "rpg-dummy-note";
  note.textContent = "더미 화면";
  caption.textContent = copy;
  screen.append(badge, geometry, note);
  figure.append(screen, caption);
  return figure;
};

const makeGraphicsComparison = (item) => {
  if (item.comparisonVideos || item.singleVideo) return makeGraphicsCaseMedia(item);
  const pair = document.createElement("div");
  pair.className = "rpg-comparison-pair";
  if (item.comparisonImages) {
    [["before", "BEFORE", item.before], ["after", "AFTER", item.after]].forEach(([phase, label, copy]) => {
      const figure = document.createElement("figure");
      const screen = document.createElement("div");
      const badge = document.createElement("span");
      const image = document.createElement("img");
      const caption = document.createElement("figcaption");
      figure.className = `rpg-comparison-frame is-${phase}`;
      screen.className = "rpg-image-screen";
      badge.className = "rpg-comparison-label";
      badge.textContent = label;
      image.src = item.comparisonImages[phase];
      image.alt = `${item.title} · ${copy} 실제 실행 화면`;
      image.loading = "lazy";
      image.decoding = "async";
      caption.textContent = copy;
      screen.append(image, badge);
      figure.append(screen, caption);
      if (item.hoverImageZoom) {
        const zoomButton = document.createElement("button");
        zoomButton.type = "button";
        zoomButton.className = "rpg-image-enlarge";
        zoomButton.textContent = "확대하기";
        zoomButton.setAttribute("aria-label", `${item.title} ${label} 사진 확대하기`);
        const preview = document.createElement("div");
        preview.className = "rpg-image-hover-preview";
        preview.setAttribute("popover", "manual");
        preview.setAttribute("aria-hidden", "true");
        const enlarged = document.createElement("img");
        enlarged.src = image.src;
        enlarged.alt = "";
        preview.append(enlarged);
        const showPreview = () => preview.showPopover();
        const hidePreview = () => preview.hidePopover();
        zoomButton.addEventListener("pointerenter", showPreview);
        zoomButton.addEventListener("pointerleave", hidePreview);
        zoomButton.addEventListener("focus", showPreview);
        zoomButton.addEventListener("blur", hidePreview);
        screen.append(zoomButton, preview);
      }
      pair.append(figure);
    });
    return pair;
  }
  pair.append(
    makeGraphicsPlaceholder("BEFORE", item.before, "before"),
    makeGraphicsPlaceholder(item.unresolved ? "ATTEMPT" : "AFTER", item.after, item.unresolved ? "attempt" : "after"),
  );
  return pair;
};

const makeGraphicsCaseMedia = (item) => {
  if (item.explanationImage) {
    const figure = document.createElement("figure");
    const image = document.createElement("img");
    const caption = document.createElement("figcaption");
    figure.className = "rpg-explainer-figure";
    image.src = item.explanationImage;
    image.alt = "이전 World Matrix에 변환을 누적해 궤도를 이탈한 경우와 기준값에서 매 프레임 새 행렬을 구성한 경우의 비교 개념도";
    image.width = 1536;
    image.height = 1024;
    image.loading = "lazy";
    image.decoding = "async";
    caption.textContent = "행렬 누적과 재구성 비교 · 실제 실행 화면이 아닌 설명용 개념도";
    figure.append(image, caption);
    return figure;
  }
  if (item.comparisonVideos || item.singleVideo) {
    const pair = document.createElement("div");
    pair.className = item.singleVideo ? "rpg-single-video" : "rpg-comparison-pair";
    const entries = item.singleVideo
      ? [["result", item.mediaLabel || "INTERACTION", item.mediaCaption || item.title]]
      : [["before", "BEFORE", item.before], ["after", "AFTER", item.after]];
    entries.forEach(([phase, label, copy]) => {
      const figure = document.createElement("figure");
      const screen = document.createElement("div");
      const badge = document.createElement("span");
      const video = document.createElement("video");
      const caption = document.createElement("figcaption");
      figure.className = `rpg-comparison-frame is-${phase}`;
      screen.className = "rpg-video-screen";
      badge.className = "rpg-comparison-label";
      badge.textContent = label;
      video.className = "rpg-autoplay-video";
      video.src = item.singleVideo || item.comparisonVideos[phase];
      video.autoplay = true;
      video.loop = true;
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute("muted", "");
      video.playsInline = true;
      video.controls = true;
      video.preload = "auto";
      video.setAttribute("aria-label", `${label} · ${copy} · 무음 반복 재생`);
      caption.textContent = copy;
      screen.append(video, badge);
      figure.append(screen, caption);
      pair.append(figure);
    });
    return pair;
  }
  return item.hideComparison ? null : makeGraphicsComparison(item);
};

const buildGraphicsShowcase = (project) => {
  const showcase = project.graphicsShowcase;
  modalFields.featuresSection.querySelector(".modal-section-title h3").textContent = "Difficulties";
  modalFields.troubleshootingSection.querySelector(".modal-section-title h3").textContent = "Implemented Functions";
  modalFields.featuresIndex.textContent = "03";
  modalFields.troubleshootingIndex.textContent = "04";
  const addOutline = (number, title, target, items = []) => {
    const entry = document.createElement("li");
    const index = document.createElement("span");
    index.textContent = number;
    entry.append(index, makeOutlineButton(title, target));
    if (items.length) {
      const nested = document.createElement("ol");
      items.forEach((item, itemIndex) => {
        const row = document.createElement("li");
        row.append(makeOutlineButton(`${String(itemIndex + 1).padStart(2, "0")}. ${item.title}`, item.target, item.summary || ""));
        nested.append(row);
      });
      entry.append(nested);
    }
    modalFields.outline.append(entry);
  };
  addOutline("03", "Difficulties", "modal-features", showcase.cases.map((item, index) => ({ title: item.title, summary: item.overviewSummary, target: `modal-feature-${index + 1}` })));
  addOutline("04", "Implemented Functions", "modal-troubleshooting", showcase.features.map((item, index) => ({ title: item.title, summary: item.copy, target: `modal-render-feature-${index + 1}` })));
  const introduction = document.createElement("p");
  introduction.className = "rpg-showcase-note";
  introduction.textContent = "Difficulties 1번은 설명용 개념도, 2번은 실제 비교 영상입니다. Implemented Functions에는 실제 비교 사진·영상과 더미 화면이 함께 배치되어 있습니다.";
  modalFields.features.append(introduction);
  showcase.cases.forEach((item, index) => {
    const article = document.createElement("article");
    const header = document.createElement("header");
    const number = document.createElement("span");
    const title = document.createElement("h4");
    const content = document.createElement("div");
    const flow = makeSystemFlow(item.steps);
    article.className = "feature-detail lsp-visual-detail rpg-focus-case";
    article.id = `modal-feature-${index + 1}`;
    number.textContent = `${String(index + 1).padStart(2, "0")}.`;
    title.textContent = item.title;
    header.append(number, title);
    if (item.unresolved) {
      const status = document.createElement("small");
      status.className = "rpg-unresolved-badge";
      status.textContent = "미해결";
      title.append(status);
    }
    content.className = "lsp-inline-explanation";
    flow.classList.add("rpg-case-flow");
    flow.setAttribute("role", "group");
    flow.setAttribute("aria-label", item.unresolved ? "분석·검토 과정" : "문제 해결 과정");
    const context = document.createElement("div");
    context.className = "rpg-resolution-block";
    [["문제 상황", item.problemCopy], [item.unresolved ? "시도와 남은 과제" : "해결 상황", item.resolutionCopy]].forEach(([heading, copy]) => {
      const section = document.createElement("section");
      const headingNode = document.createElement("h5");
      const text = document.createElement("p");
      headingNode.textContent = heading;
      appendEmphasizedText(text, copy, [...item.original.emphasis, "설정한 궤도를 이탈", "클래스화", "멤버", "본 계층", "X·Y·Z축", "행렬곱", "추측", "매 프레임", "본 이름·계층", "위치·회전·크기", "구현하지 못했습니다"]);
      section.append(headingNode, text);
      context.append(section);
    });
    content.append(context);
    if (!item.hideFlow) content.append(flow);
    const media = makeGraphicsCaseMedia(item);
    if (media) content.append(media);
    article.append(header, makeFeatureKeywords(item.original.emphasis.slice(0, 4)), content);
    modalFields.features.append(article);
  });
  modalFields.troubleshooting.classList.add("rpg-feature-strip");
  showcase.features.forEach((item, index) => {
    const article = document.createElement("article");
    const copy = document.createElement("div");
    const number = document.createElement("span");
    const title = document.createElement("h4");
    const description = document.createElement("p");
    article.id = `modal-render-feature-${index + 1}`;
    article.className = "rpg-feature-step";
    article.style.zIndex = String(index + 1);
    copy.className = "rpg-feature-step-copy";
    number.className = "rpg-feature-step-number";
    number.textContent = String(index + 1).padStart(2, "0");
    title.textContent = item.title;
    description.textContent = item.copy;
    copy.append(number, title, description);
    article.append(copy, makeGraphicsComparison(item));
    modalFields.troubleshooting.append(article);
  });
};

const topicModal = document.querySelector("#topic-modal");
const topicTitle = topicModal.querySelector("#topic-modal-title");
const topicCategory = topicModal.querySelector("#topic-modal-category");
const topicContent = topicModal.querySelector("#topic-modal-content");
const topicClose = topicModal.querySelector(".design-modal-close");
const topicEntries = new Map();
let topicOpener = null;

modal.querySelector("#modal-architecture-collapse").addEventListener("toggle", (event) => {
  if (event.currentTarget.open) event.currentTarget.querySelectorAll(".mermaid-canvas").forEach(queueMermaidRender);
});

const getTopicImplementation = (project, feature, type, index) => {
  if (feature.inlineImplementation) return feature.inlineImplementation;
  const documents = project.designDocument;
  const documentFeature = type === "otherFeatures"
    ? documents?.coreFeatures?.[feature.implementationIndex]
    : type === "coreFeatures"
      ? documents?.coreFeatures?.find((item) => item.title === feature.title)
      : documents?.troubleshooting?.[index];
  if (documentFeature) return documentFeature;
  return {
    intent: feature.why || feature.summary || feature.copy || feature.problem || "",
    keywords: feature.keywords || feature.emphasis || [],
    decisions: feature.details || feature.flow || [[type === "troubleshooting" ? "해결 방법" : "설계 방식", feature.how || feature.solution || feature.copy || feature.summary || ""]],
    diagram: feature.diagram,
    implementationSections: feature.implementationSections,
    sources: feature.sources,
    tradeoff: feature.tradeoff,
  };
};

const playPopupVideos = (root) => {
  root.querySelectorAll("video").forEach((video) => {
    if (video.hidden || !video.getClientRects().length) return;
    video.muted = true;
    video.defaultMuted = true;
    video.autoplay = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "auto";
    video.play().catch(() => {});
  });
};

const openTopic = (entry, opener) => {
  const { feature, project, type, index, label } = entry;
  topicOpener = opener;
  topicTitle.textContent = feature.title;
  topicCategory.textContent = `${project.title.toUpperCase()} / ${label.toUpperCase()} / ${String(index + 1).padStart(2, "0")}`;
  const visual = feature.visual || {
    src: feature.explainer,
    alt: `${feature.title} 구현 흐름 개념도`,
    brief: feature.summary || feature.copy || feature.how || "",
    ...(type === "troubleshooting" ? { problem: feature.problem, solution: feature.solution, solutionLabel: feature.solutionLabel } : {}),
    keywords: feature.keywords || feature.emphasis || [],
  };
  const implementation = project.graphicsShowcase ? null : getTopicImplementation(project, feature, type, index);
  const article = document.createElement("article");
  article.className = "topic-detail";
  if (feature.unresolved) {
    const badge = document.createElement("p");
    badge.className = "rpg-unresolved-badge";
    badge.textContent = "미해결";
    article.append(badge);
  }
  article.append(makeFeatureKeywords(feature.keywords || feature.emphasis), makeInlineVisualExplanation({ ...feature, visual }, implementation, project));
  topicContent.replaceChildren(article);
  topicModal.showModal();
  playPopupVideos(topicModal);
  topicModal.scrollTop = 0;
  topicClose.focus();
  observeMermaidDiagrams(topicModal);
};

const closeTopic = () => {
  topicContent.querySelectorAll("video").forEach((video) => video.pause());
  topicContent.querySelectorAll(".rpg-image-hover-preview:popover-open").forEach((preview) => preview.hidePopover());
  if (topicModal.open) topicModal.close();
};
topicClose.addEventListener("click", closeTopic);
topicModal.addEventListener("click", (event) => {
  if (event.target === topicModal) closeTopic();
});
topicModal.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeTopic();
});
topicModal.addEventListener("close", () => {
  topicContent.querySelectorAll("video").forEach((video) => video.pause());
  topicContent.replaceChildren();
  if (modal.open && topicOpener?.isConnected) topicOpener.focus({ preventScroll: true });
  topicOpener = null;
});

const buildProjectDetail = (project) => {
  topicEntries.clear();
  modalFields.outline.classList.add("is-topic-outline");
  [modalFields.outline, modalFields.principles, modalFields.features, modalFields.others, modalFields.troubleshooting].forEach((list) => list.replaceChildren());
  [modalFields.featuresSection, modalFields.othersSection, modalFields.troubleshootingSection].forEach((section) => { section.hidden = true; });
  const principles = project.principles || [];
  const hasReflection = Boolean(project.reflectionTitle || project.reflection);
  modalFields.principlesSection.hidden = principles.length === 0;
  modalFields.reflectionSection.hidden = !hasReflection;
  modalFields.reflectionTitle.textContent = project.reflectionTitle || "";
  modalFields.reflectionCopy.textContent = project.reflection || "";
  let groups = [
    ["Core Features", "coreFeatures", project.coreFeatures || []],
    ["Other Functions", "otherFeatures", project.otherFeatures || []],
    ["Troubleshooting", "troubleshooting", project.troubleshooting || []],
  ];
  if (project.graphicsShowcase) {
    groups = [
      ["Core Features", "coreFeatures", project.graphicsShowcase.features.map((item) => ({ ...item, summary: item.copy, comparisonMedia: item }))],
      ["Troubleshooting", "troubleshooting", project.graphicsShowcase.cases.map((item) => ({
        ...item.original, title: item.title, summary: item.overviewSummary, problem: item.problemCopy, solution: item.resolutionCopy,
        solutionLabel: item.unresolved ? "시도와 남은 과제" : "해결 방법", unresolved: item.unresolved,
        visual: { src: item.explanationImage, alt: `${item.title} 비교 개념도`, problem: item.problemCopy, solution: item.resolutionCopy, solutionLabel: item.unresolved ? "시도와 남은 과제" : "해결 방법", keywords: item.original.emphasis },
        comparisonMedia: !item.hideComparison && !item.explanationImage ? item : null,
      }))],
    ];
  }
  const hasTopics = groups.some(([, , items]) => items.length);
  modalFields.detail.hidden = !(hasTopics || principles.length || hasReflection);
  overviewJumpButton.hidden = modalFields.detail.hidden;
  let sectionNumber = 3;
  const addSectionLink = (label, target, description = "") => {
    const row = document.createElement("li");
    const number = document.createElement("span");
    number.textContent = String(sectionNumber++).padStart(2, "0");
    row.append(makeOutlineButton(label, target, description));
    modalFields.outline.append(row);
    return number.textContent;
  };
  if (principles.length) {
    modalFields.principlesIndex.textContent = addSectionLink("Design Principles", "modal-principles");
    principles.forEach(([label, copy]) => {
      const row = document.createElement("li");
      const title = document.createElement("strong");
      const description = document.createElement("p");
      title.textContent = label;
      description.textContent = copy;
      row.append(title, description);
      modalFields.principles.append(row);
    });
  }
  groups.forEach(([label, type, items]) => {
    if (!items.length) return;
    const row = document.createElement("li");
    const title = document.createElement(type === "otherFeatures" ? "button" : "span");
    const list = document.createElement("ol");
    sectionNumber += 1;
    title.className = "outline-title topic-group-title";
    title.textContent = label;
    if (type === "otherFeatures") {
      title.type = "button";
      title.classList.add("outline-toggle");
      if (project.otherFeaturesNote) {
        const caption = document.createElement("span");
        const note = document.createElement("small");
        note.className = "outline-group-note";
        note.textContent = project.otherFeaturesNote;
        caption.append(label, note);
        title.replaceChildren(caption);
      }
      list.id = "modal-topic-other-list";
      list.hidden = true;
      title.dataset.outlineToggle = list.id;
      title.setAttribute("aria-expanded", "false");
      title.setAttribute("aria-controls", list.id);
      const icon = document.createElement("span");
      icon.className = "outline-toggle-icon";
      icon.setAttribute("aria-hidden", "true");
      title.append(icon);
    }
    items.forEach((feature, index) => {
      const key = `${type}-${index}`;
      topicEntries.set(key, { project, feature, type, index, label });
      const item = document.createElement("li");
      const problemTitles = [
        "싱글톤 초기화 시점과 타입별 관리가 맞지 않는 문제",
        "수신·씬 준비 시점 차이와 이전 월드 상태가 남는 문제",
        "몬스터 중복 생성과 지형 높이 불일치",
        "공격·피격 애니메이션의 전이와 클립 관리 중복",
      ];
      const overviewTitle = type === "troubleshooting" && project === everwindProject ? problemTitles[index] : feature.title;
      const overviewCopy = type === "troubleshooting"
        ? feature.visual?.solution || feature.solution || feature.summary || ""
        : feature.summary || feature.copy || "";
      const trigger = makeOutlineButton(overviewTitle, "", overviewCopy, feature.keywords || feature.emphasis);
      delete trigger.dataset.modalTarget;
      trigger.dataset.topic = key;
      trigger.setAttribute("aria-haspopup", "dialog");
      trigger.setAttribute("aria-controls", "topic-modal");
      item.append(trigger);
      list.append(item);
    });
    row.append(title, list);
    modalFields.outline.append(row);
  });
};

let activeProject = null;

const openProject = (projectId) => {
  const project = projects[projectId];
  if (!project) return;
  const isCollection = Boolean(project.otherProjects?.length);
  const hasDesignPage = Boolean(project.designDocument && project.designDocument.standalonePage !== false);
  activeProject = project;

  modal.classList.toggle("is-collection", isCollection);
  modal.classList.toggle("is-everwind-revised", projectId === "project-everwind-ai");
  modal.classList.remove("is-graphics-showcase");
  const toolbar = modal.querySelector(".modal-toolbar");
  const shell = modal.querySelector(".modal-shell");
  shell.prepend(toolbar);
  shell.scrollTop = 0;
  modal.classList.toggle("has-inline-visuals", Boolean(project.inlineVisuals));
  modal.classList.toggle("has-design-document", hasDesignPage);
  designOpenButton.hidden = !hasDesignPage;
  designOpenButton.textContent = project.designDocument?.buttonLabel || "상세 설계 페이지";

  modalFields.type.textContent = project.type;
  modalFields.title.textContent = project.title;
  modalFields.period.textContent = project.period;
  modalFields.period.hidden = isCollection;
  modalFields.feature.textContent = project.feature || "";
  modalFields.challenge.textContent = project.challenge || "";
  modalFields.solution.textContent = project.solution || "";
  modalFields.gallerySection.hidden = isCollection;
  modalFields.otherProjectsSection.hidden = !isCollection;
  modalFields.footer.hidden = isCollection;
  buildOtherProjects(project.otherProjects || []);
  const hasOverview = Boolean(project.overviewTitle || project.overview || project.info?.length);
  modalFields.overview.hidden = !hasOverview;
  modalFields.overviewTitle.textContent = project.overviewTitle || "";
  modalFields.overviewCopy.textContent = project.overview || "";
  const hasMotivation = Boolean(project.motivationTitle || project.motivation);
  modalFields.motivation.hidden = !hasMotivation;
  modalFields.motivationTitle.textContent = project.motivationTitle || "";
  modalFields.motivationCopy.textContent = project.motivation || "";
  modalFields.info.replaceChildren(
    ...(project.info || []).flatMap(([label, value]) => {
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      return [term, description];
    }),
  );
  const architectureOverview = project.architectureOverview;
  modalFields.gallerySection.after(modalFields.overview);
  modalFields.galleryIndex.textContent = "01";
  modalFields.overviewIndex.textContent = "02";
  modalFields.architectureSummary.hidden = !architectureOverview;
  modalFields.architectureFlow.replaceChildren();
  modalFields.architectureDiagram.replaceChildren();
  const architectureCollapse = modal.querySelector("#modal-architecture-collapse");
  const isRevised = projectId === "project-everwind-ai";
  modalFields.galleryIndex.hidden = !isRevised;
  modalFields.overviewIndex.hidden = !isRevised;
  architectureCollapse.open = false;
  if (architectureOverview) {
    modalFields.architectureTitle.textContent = architectureOverview.title || "전체 시스템 흐름";
    modalFields.architectureFlow.hidden = !architectureOverview.flow?.length;
    if (architectureOverview.flow?.length) modalFields.architectureFlow.append(makeSystemFlow(architectureOverview.flow));
    if (architectureOverview.diagram) modalFields.architectureDiagram.append(makeUmlDiagram(architectureOverview.diagram));
    if (architectureOverview.contributions?.length) modalFields.architectureDiagram.append(makeDecisionList(architectureOverview.contributions, "design-decision-list", ["개인 구현", "공동 수정", "팀원 기반"]));
    if (architectureOverview.details?.length) modalFields.architectureDiagram.append(makeArchitectureDetailList(architectureOverview.details, "확장 구조도"));
  }
  modalFields.story.hidden = isCollection || !(project.feature || project.challenge || project.solution);
  modalFields.tags.replaceChildren(
    ...(project.tags || []).map((tag) => {
      const item = document.createElement("li");
      item.textContent = tag;
      return item;
    }),
  );
  modalFields.tags.hidden = (project.tags || []).length === 0;
  buildGallery(project.images || []);
  buildProjectDetail(project);

  modal.showModal();
  playPopupVideos(modal);
  modal.scrollTop = 0;
  document.body.classList.add("modal-open");
  if (architectureOverview?.diagram || project.inlineVisuals) observeMermaidDiagrams(modal);
  closeButton.focus();
};

document.querySelectorAll("[data-project-open]").forEach((button) => {
  button.addEventListener("click", () => openProject(button.dataset.projectOpen));
});

let featureHighlightStartTimer;
let featureHighlightEndTimer;

const setOtherFunctionsExpanded = (expanded) => {
  modalFields.othersToggle.setAttribute("aria-expanded", String(expanded));
  modalFields.others.hidden = !expanded;
};

modalFields.othersToggle.addEventListener("click", () => {
  const expanded = modalFields.othersToggle.getAttribute("aria-expanded") === "true";
  setOtherFunctionsExpanded(!expanded);
});

modalFields.others.addEventListener("click", (event) => {
  const toggle = event.target.closest("[data-other-uml-toggle]");
  if (!toggle) return;
  const panel = modal.querySelector(`#${toggle.dataset.otherUmlToggle}`);
  if (!panel) return;
  const expanded = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", String(!expanded));
  toggle.querySelector(".inline-collapse-label").textContent = expanded ? "구조 UML 보기" : "구조 UML 접기";
  panel.hidden = expanded;
  if (!expanded) panel.querySelectorAll(".mermaid-canvas").forEach(queueMermaidRender);
});

modalFields.outline.addEventListener("click", (event) => {
  const topicTrigger = event.target.closest("[data-topic]");
  if (topicTrigger) {
    const entry = topicEntries.get(topicTrigger.dataset.topic);
    if (entry) openTopic(entry, topicTrigger);
    return;
  }
  const toggle = event.target.closest("[data-outline-toggle]");
  if (toggle) {
    const list = modal.querySelector(`#${toggle.dataset.outlineToggle}`);
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    list.hidden = expanded;
    return;
  }
  const button = event.target.closest("[data-modal-target]");
  if (!button) return;
  const target = modal.querySelector(`#${button.dataset.modalTarget}`);
  if (target?.matches(".other-feature-detail")) setOtherFunctionsExpanded(true);
  target?.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "center" });
  if (!target?.matches(".feature-detail, .other-feature-detail, .troubleshooting-detail")) return;

  window.clearTimeout(featureHighlightStartTimer);
  window.clearTimeout(featureHighlightEndTimer);
  modal.querySelectorAll(".is-outline-highlight").forEach((item) => {
    item.classList.remove("is-outline-highlight");
  });
  featureHighlightStartTimer = window.setTimeout(() => {
    target.classList.add("is-outline-highlight");
    featureHighlightEndTimer = window.setTimeout(() => {
      target.classList.remove("is-outline-highlight");
    }, 1500);
  }, reduceMotion.matches ? 0 : 350);
});

overviewJumpButton.addEventListener("click", () => {
  modalFields.detail.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
});

let designHighlightTimer;
let designScrollFrame;

const setDesignTocActive = (targetId) => {
  const buttons = [...designToc.querySelectorAll("[data-design-target]")];
  buttons.forEach((button) => {
    button.classList.remove("is-active", "is-parent-active");
    button.removeAttribute("aria-current");
  });

  const activeButton = buttons.find((button) => button.dataset.designTarget === targetId);
  if (!activeButton) return;
  activeButton.classList.add("is-active");
  activeButton.setAttribute("aria-current", "location");

  const parentTargets = [];
  const deepDomainMatch = targetId.match(/^design-doc-([a-z0-9-]+)-\d+$/);
  if (deepDomainMatch) parentTargets.push(`design-doc-${deepDomainMatch[1]}`);
  if (targetId.startsWith("design-doc-")) parentTargets.push("design-technical-docs");
  parentTargets.forEach((parentTarget) => {
    buttons.find((button) => button.dataset.designTarget === parentTarget)?.classList.add("is-parent-active");
  });

  const tocPanel = designToc.closest(".design-toc");
  if (!tocPanel || !activeButton.offsetParent || tocPanel.scrollHeight <= tocPanel.clientHeight) return;
  const panelRect = tocPanel.getBoundingClientRect();
  const buttonRect = activeButton.getBoundingClientRect();
  if (buttonRect.top < panelRect.top + 8) tocPanel.scrollTop -= panelRect.top + 8 - buttonRect.top;
  else if (buttonRect.bottom > panelRect.bottom - 8) tocPanel.scrollTop += buttonRect.bottom - panelRect.bottom + 8;
};

const updateDesignTocActive = () => {
  designScrollFrame = undefined;
  if (!designModal.open) return;
  const modalRect = designModal.getBoundingClientRect();
  const headerBottom = designModal.querySelector(".design-modal-header").getBoundingClientRect().bottom;
  const activationLine = headerBottom + Math.max(0, modalRect.bottom - headerBottom) * 0.1;
  const buttons = [...designToc.querySelectorAll("[data-design-target]")];
  let activeTarget = buttons[0]?.dataset.designTarget;
  buttons.forEach((button) => {
    const target = designModal.querySelector(`#${button.dataset.designTarget}`);
    if (target && target.getBoundingClientRect().top <= activationLine) activeTarget = button.dataset.designTarget;
  });
  if (activeTarget) setDesignTocActive(activeTarget);
};

const scheduleDesignTocUpdate = () => {
  if (designScrollFrame) return;
  designScrollFrame = window.requestAnimationFrame(updateDesignTocActive);
};

designOpenButton.addEventListener("click", () => {
  if (!activeProject?.designDocument || activeProject.designDocument.standalonePage === false) return;
  designModalProjectType.textContent = activeProject.designDocument.modalLabel
    || activeProject.designDocument.kicker
    || `${activeProject.title.toUpperCase()} 상세 기술 설계`;
  designModal.querySelector("#design-modal-title").textContent = activeProject.designDocument.modalTitle
    || "상세 설계 페이지";
  buildDesignDocument(activeProject.designDocument);
  designModal.showModal();
  designModal.scrollTop = 0;
  designModalClose.focus();
  window.requestAnimationFrame(() => {
    observeMermaidDiagrams();
    updateDesignTocActive();
  });
});

designToc.addEventListener("click", (event) => {
  const button = event.target.closest("[data-design-target]");
  if (!button) return;
  const target = designModal.querySelector(`#${button.dataset.designTarget}`);
  if (!target) return;
  setDesignTocActive(button.dataset.designTarget);
  const targetDistance = Math.abs(target.getBoundingClientRect().top - designModal.getBoundingClientRect().top);
  const scrollBehavior = reduceMotion.matches || targetDistance > designModal.clientHeight * 1.5 ? "auto" : "smooth";
  target.scrollIntoView({ behavior: scrollBehavior, block: "start" });
  window.clearTimeout(designHighlightTimer);
  designModal.querySelectorAll(".is-design-highlight").forEach((item) => item.classList.remove("is-design-highlight"));
  target.classList.add("is-design-highlight");
  designHighlightTimer = window.setTimeout(() => target.classList.remove("is-design-highlight"), 1500);
});

const closeDesignDocument = () => {
  closeUmlZoom();
  mermaidDiagramObserver?.disconnect();
  if (designScrollFrame) window.cancelAnimationFrame(designScrollFrame);
  designScrollFrame = undefined;
  if (designModal.open) designModal.close();
};

designModalClose.addEventListener("click", closeDesignDocument);
designModal.addEventListener("scroll", scheduleDesignTocUpdate, { passive: true });
designModal.addEventListener("click", (event) => {
  if (event.target === designModal) closeDesignDocument();
});
designModal.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeDesignDocument();
});

const handleImplementationClick = (event) => {
  const trigger = event.target.closest("[data-implementation-index]");
  if (!trigger || !activeProject?.designDocument) return;
  const index = Number(trigger.dataset.implementationIndex);
  const type = trigger.dataset.implementationType || "coreFeatures";
  const feature = activeProject.designDocument[type]?.[index];
  if (!feature) return;
  const explanationTitle = type === "troubleshooting" ? "상세 해결 설명" : "상세 구현 설명";
  featureDesignTitle.textContent = explanationTitle;
  featureDesignClose.setAttribute("aria-label", `${explanationTitle} 닫기`);
  const projectLabel = activeProject.title.toUpperCase();
  featureDesignModal.querySelector(".project-type").textContent = type === "troubleshooting"
    ? `${projectLabel} / TROUBLESHOOTING`
    : `${projectLabel} / ${trigger.closest(".other-feature-detail") ? "OTHER FUNCTIONS" : "CORE FEATURE"}`;
  featureDesignContent.replaceChildren(makeFeatureImplementation(feature, index));
  featureDesignModal.showModal();
  featureDesignModal.scrollTop = 0;
  featureDesignClose.focus();
  observeMermaidDiagrams(featureDesignModal);
};
modalFields.features.addEventListener("click", handleImplementationClick);
modalFields.troubleshooting.addEventListener("click", handleImplementationClick);
modalFields.others.addEventListener("click", handleImplementationClick);

const closeFeatureImplementation = () => {
  if (featureDesignModal.open) featureDesignModal.close();
};
featureDesignClose.addEventListener("click", closeFeatureImplementation);
featureDesignModal.addEventListener("click", (event) => {
  if (event.target === featureDesignModal) closeFeatureImplementation();
});
featureDesignModal.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeFeatureImplementation();
});

const closeFeatureMedia = () => {
  featureVideo.pause();
  featureVideo.removeAttribute("src");
  featureVideo.load();
  featureVideo.hidden = true;
  featureImage.removeAttribute("src");
  featureImage.alt = "";
  featureImage.hidden = true;
  featureMediaGrid.querySelectorAll("video").forEach((video) => video.pause());
  featureMediaGrid.replaceChildren();
  featureMediaGrid.hidden = true;
  imageZoomOverlay.hidden = true;
  imageZoomImage.removeAttribute("src");
  imageZoomImage.alt = "";
  videoModal.close();
};

modalFields.otherProjects.addEventListener("click", (event) => {
  const trigger = event.target.closest(".other-project-media-trigger");
  if (!trigger) return;
  const project = activeOtherProjects[Number(trigger.dataset.projectIndex)];
  const mediaItems = (project?.features || []).filter((feature) => feature.media);
  if (!project || mediaItems.length === 0) return;

  featureVideo.pause();
  featureVideo.removeAttribute("src");
  featureVideo.load();
  featureVideo.hidden = true;
  featureImage.removeAttribute("src");
  featureImage.hidden = true;
  featureMediaGrid.replaceChildren(...mediaItems.map((feature) => {
    const figure = document.createElement("figure");
    const media = feature.media;
    let content;
    figure.className = "feature-media-item";

    if (media.type === "video") {
      content = document.createElement("video");
      content.src = media.src;
      content.controls = true;
      content.loop = true;
      content.muted = true;
      content.playsInline = true;
      content.preload = "metadata";
    } else if (media.type === "image") {
      content = document.createElement("img");
      content.src = media.src;
      content.alt = media.alt || `${feature.title} 결과`;
      if (media.zoomable) {
        const zoomTrigger = document.createElement("button");
        zoomTrigger.type = "button";
        zoomTrigger.className = "feature-media-zoom-trigger";
        zoomTrigger.dataset.mediaSrc = media.src;
        zoomTrigger.dataset.mediaAlt = content.alt;
        zoomTrigger.dataset.mediaTitle = feature.title;
        zoomTrigger.setAttribute("aria-label", `${feature.title} 이미지 확대 보기`);
        zoomTrigger.append(content);
        content = zoomTrigger;
      }
    } else {
      content = document.createElement("div");
      content.className = "feature-media-placeholder";
      const placeholderLabel = document.createElement("span");
      placeholderLabel.textContent = "MEDIA PLACEHOLDER";
      content.append(placeholderLabel);
    }

    const caption = document.createElement("figcaption");
    caption.textContent = feature.title;
    figure.append(content, caption);
    return figure;
  }));
  featureMediaGrid.dataset.count = String(mediaItems.length);
  featureMediaGrid.hidden = false;
  videoModalTitle.textContent = `${project.title} 구현 기능`;
  videoModal.showModal();
  playPopupVideos(videoModal);
  videoModalClose.focus();
});

const closeImageZoom = () => {
  imageZoomOverlay.hidden = true;
  imageZoomImage.removeAttribute("src");
  imageZoomImage.alt = "";
};

featureMediaGrid.addEventListener("click", (event) => {
  const trigger = event.target.closest(".feature-media-zoom-trigger");
  if (!trigger) return;
  imageZoomTitle.textContent = trigger.dataset.mediaTitle || "이미지 확대 보기";
  imageZoomImage.src = trigger.dataset.mediaSrc;
  imageZoomImage.alt = trigger.dataset.mediaAlt || imageZoomTitle.textContent;
  imageZoomOverlay.hidden = false;
  imageZoomClose.focus();
});

imageZoomClose.addEventListener("click", closeImageZoom);
imageZoomOverlay.addEventListener("click", (event) => {
  if (event.target === imageZoomOverlay) closeImageZoom();
});

const handleResultMediaClick = (event) => {
  const trigger = event.target.closest(".feature-result-trigger");
  if (!trigger) return;
  const mediaType = trigger.dataset.mediaType || "video";
  featureMediaGrid.replaceChildren();
  featureMediaGrid.hidden = true;
  videoModalTitle.textContent = trigger.dataset.mediaTitle || (mediaType === "image" ? "결과 사진" : "결과 영상");
  featureVideo.hidden = mediaType !== "video";
  featureImage.hidden = mediaType !== "image";
  if (mediaType === "image") {
    featureImage.src = trigger.dataset.mediaSrc;
    featureImage.alt = trigger.dataset.mediaAlt || videoModalTitle.textContent;
  } else {
    featureVideo.src = trigger.dataset.mediaSrc;
  }
  videoModal.showModal();
  if (mediaType === "video") playPopupVideos(videoModal);
  videoModalClose.focus();
};
modalFields.features.addEventListener("click", handleResultMediaClick);
modalFields.troubleshooting.addEventListener("click", handleResultMediaClick);
modalFields.others.addEventListener("click", handleResultMediaClick);
technicalDocumentList.addEventListener("click", handleResultMediaClick);
topicContent.addEventListener("click", handleResultMediaClick);

videoModalClose.addEventListener("click", closeFeatureMedia);
videoModal.addEventListener("click", (event) => {
  if (event.target === videoModal) closeFeatureMedia();
});
videoModal.addEventListener("cancel", (event) => {
  event.preventDefault();
  if (!imageZoomOverlay.hidden) {
    closeImageZoom();
    return;
  }
  closeFeatureMedia();
});

closeButton.addEventListener("click", () => modal.close());
modal.addEventListener("click", (event) => {
  if (event.target === modal) modal.close();
});
modal.addEventListener("close", () => {
  closeTopic();
  modal.querySelectorAll(".rpg-image-hover-preview:popover-open").forEach((preview) => preview.hidePopover());
  modal.querySelectorAll(".lsp-inline-result video, .rpg-autoplay-video").forEach((video) => video.pause());
  closeDesignDocument();
  closeFeatureImplementation();
  activeProject = null;
  document.body.classList.remove("modal-open");
});

// Award links lead to the corresponding project block and briefly mark it.
document.querySelectorAll('[data-project-jump]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    history.pushState(null, '', link.getAttribute('href'));
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: 'instant', block: 'center' });
    target.classList.remove('project-jump-highlight');
    void target.offsetWidth;
    target.classList.add('project-jump-highlight');
    clearTimeout(target.projectHighlightTimer);
    target.projectHighlightTimer = setTimeout(() => target.classList.remove('project-jump-highlight'), 2100);
  });
});

const certificatesDialog = document.querySelector('#certificates-dialog');
const certificateGallery = certificatesDialog.querySelector('.certificates-gallery');
document.querySelectorAll('[data-certificates-open]').forEach((button) => {
  button.addEventListener('click', () => {
    const key = button.dataset.certificatesOpen;
    certificateGallery.replaceChildren(document.querySelector('#certificates-' + key).content.cloneNode(true));
    certificatesDialog.querySelector('h2').textContent = ({ tutoring: '교내 튜터링 수료증', mentoring: '교내 멘토링 수료증', prototype: '프로토타입 분야 우수상', graduation: '졸업작품 우수상' })[key];
    certificatesDialog.showModal();
  });
});
certificatesDialog.querySelector('[data-certificates-close]').addEventListener('click', () => certificatesDialog.close());

// Crop the bottom of the portrait to align the profile with the Resume tables.
const profileSidebar = document.querySelector('.profile-sidebar');
const syncProfileHeight = () => {
  profileSidebar.style.height = window.matchMedia('(min-width: 1151px)').matches
    ? document.querySelector('.profile-resume').offsetHeight + 'px' : '';
};
new ResizeObserver(syncProfileHeight).observe(document.querySelector('.profile-resume'));
window.addEventListener('resize', syncProfileHeight, { passive: true });
syncProfileHeight();

// Center the profile/Resume block when entering from the opening-page button.
document.querySelector('.hero a.button[href="#resume"]').addEventListener('click', (event) => {
  event.preventDefault();
  const layout = document.querySelector('.about-layout');
  const rect = layout.getBoundingClientRect();
  const top = rect.height <= window.innerHeight - 160
    ? window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2
    : window.scrollY + rect.top - 120;
  history.pushState(null, '', '#resume');
  window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion.matches ? 'instant' : 'smooth' });
});
