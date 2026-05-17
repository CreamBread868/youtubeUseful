import { world, system, CommandPermissionLevel } from "@minecraft/server";
import { ModalFormData } from "@minecraft/server-ui";
const savedLocations = new Map();

const commandList = {
    "help": {
        aliases: ["h"],
        description: "利用可能なコマンドのリストを表示します。",
        execute: (player, args) => {
            player.sendMessage("§a--- コマンドリスト ---");
            for (const [cmdName, cmdData] of Object.entries(commandList)) {
                let aliasText = "";
                if (cmdData.aliases && cmdData.aliases.length > 0) {
                    aliasText = ` §7(ショートカット: ${cmdData.aliases.map(a => '/yt:' + a).join(', ')})§r`;
                }
                player.sendMessage(`§e/yt:${cmdName}${aliasText}§r : ${cmdData.description}`);
            }
        }
    },
    "savelocation": {
        aliases: ["sl", "save"],
        description: "現在位置と向いている方向を保存します",
        execute: (player, args) => {
            const loc = player.location;
            const dim = player.dimension;
            const rot = player.getRotation(); // 向いている方向(ピッチとヨー)を取得

            // MapにプレイヤーのIDをキーとして保存
            savedLocations.set(player.id, {
                location: loc,
                dimension: dim,
                rotation: rot
            });

            player.sendMessage(`§a現在位置と方向を保存しました！ (${Math.floor(loc.x)}, ${Math.floor(loc.y)}, ${Math.floor(loc.z)})`);
        }
    },
    "loadlocation": {
        aliases: ["ll", "load"],
        description: "保存した位置と方向にテレポートします",
        execute: (player, args) => {
            const data = savedLocations.get(player.id);

            if (!data) {
                player.sendMessage(`§c位置が保存されていません。先に /yt:save を実行してください。`);
                return;
            }

            // 保存した位置、ディメンション、方向を指定してテレポート
            player.teleport(data.location, {
                dimension: data.dimension,
                rotation: data.rotation
            });
            player.sendMessage(`§a保存された位置にテレポートしました！`);
        }
    },
    "chatclear": {
        aliases: ["cc"],
        description: "チャットを消します",
        execute: (player, args) => {
            for (let i = 0; i < 100; i++) {
                system.runTimeout(() => {
                    world.sendMessage(" ");
                }, i);
            }
        }
    },
    "changename": {
        aliases: ["cn"],
        description: "名前を変更します",
        execute: (player, args) => {
            system.run(() => {
                changeName(player);
            });
        }
    }
};

// カスタムコマンドAPIを使用して / コマンドとして登録
system.beforeEvents.startup.subscribe((ev) => {
    for (const [cmdName, cmdData] of Object.entries(commandList)) {

        const executeCallback = (origin, ...args) => {
            const player = origin.sourceEntity;
            // プレイヤーからの実行のみ許可する
            if (!player || player.typeId !== "minecraft:player") return;
            system.run(() => {
                try {
                    cmdData.execute(player, args);
                } catch (e) {
                    player.sendMessage(`§cコマンドの実行中にエラーが発生しました: ${e.message}`);
                }
            })
        };

        // メインコマンドを登録 (/yt:helpなど)
        ev.customCommandRegistry.registerCommand({
            name: `yt:${cmdName.toLowerCase()}`,
            description: cmdData.description,
            permissionLevel: CommandPermissionLevel.Any,
            cheatsRequired: false
        }, executeCallback);

        // エイリアス（ショートカット）も別コマンドとして登録
        if (cmdData.aliases) {
            for (const alias of cmdData.aliases) {
                ev.customCommandRegistry.registerCommand({
                    name: `yt:${alias.toLowerCase()}`,
                    description: cmdData.description,
                    permissionLevel: CommandPermissionLevel.Any,
                    cheatsRequired: false
                }, executeCallback);
            }
        }
    }
});

async function changeName(player) {
    const modal = new ModalFormData();
    const players = world.getAllPlayers();
    const playerNames = players.map(p => p.name);

    modal.title("§6名前変更");
    modal.dropdown("プレイヤーリスト", playerNames); // formValues[0] にインデックスが入る
    modal.textField("§6名前", "変更したい名前を入力してください"); // formValues[1] に文字列が入る

    // チャット欄を閉じる時間を稼ぐため、10ティック（0.5秒）後にフォームを表示する
    system.runTimeout(async () => {
        try {
            const res = await modal.show(player);
            if (res.canceled) return;

            // 値の受け取りを修正
            const playerIndex = res.formValues[0]; // 選択されたプレイヤーのインデックス
            const name = res.formValues[1]; // 入力された新しい名前

            const playerName = playerNames[playerIndex];
            const targetPlayer = players.find(p => p.name === playerName);

            if (!targetPlayer) return;

            targetPlayer.nameTag = name;
            player.sendMessage(`§a${targetPlayer.name} の名前を '${name}' に変更しました`);
        } catch (e) {
            player.sendMessage("§cフォームの表示中にエラーが発生しました: " + e.message);
        }
    }, 10);
}