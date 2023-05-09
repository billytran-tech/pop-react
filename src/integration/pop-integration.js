/* eslint-disable */
import * as buffer from 'buffer'
window.Buffer = buffer.Buffer;
import * as anchor from '@coral-xyz/anchor'
import { bs58 } from '@coral-xyz/anchor/dist/cjs/utils/bytes';
import idl from './pop.json';

/// constants for seeds
export const POP_TAG = Buffer.from("POP_TAG");
export const POP_TREASURY_TAG = Buffer.from("POP_TREASURY_TAG");
export const POP_FEE_VAULT_TAG = Buffer.from("POP_FEE_VAULT_TAG");
export const POP_USER_TAG = Buffer.from("POP_USER_TAG");
export const POP_USER_TREASURY_TAG = Buffer.from("POP_USER_TREASURY_TAG");
export const POP_GAME_TAG = Buffer.from("POP_GAME");
export const POP_GAME_PLAYER_TAG = Buffer.from("POP_GAME_PLAYER");

/// constants for max string length
export const ROOM_NAME_LEN = 200;
export const PLAYER_NAME_LEN = 32;
export const DISCORD_URL_LEN = 300;
export const TWITTER_URL_LEN = 300;


/// constants for addresses
export const BACKEND_PROVIDER_WALLET = "FFbRMZZgtBivfErsZmDdwYwaXVD8Sc5nJXkMicAG16xr";
export const ADMINS = [
    "FFbRMZZgtBivfErsZmDdwYwaXVD8Sc5nJXkMicAG16xr",
];

/// constants for platform configrations
export const PERCENT_DENOMINATOR = 1000; // 76 -> 7.6% 
export const MAX_ROOM_COUNT = 20;
export const MAX_PLAYERS_PER_ROUND = 10;
export const MAX_BALLOONS_PER_PLAYER = 10;


export const commitment = 'confirmed'
const systemProgram = anchor.web3.SystemProgram.programId;
const rent = anchor.web3.SYSVAR_RENT_PUBKEY;
const clock = anchor.web3.SYSVAR_CLOCK_PUBKEY;
const defaults = {
    systemProgram,
    rent,
    clock,
};

export const initPopProgram = (
    connection,
    wallet,
    programId,
  ) => {
    const provider = new anchor.AnchorProvider(
        connection,
        wallet,
        anchor.AnchorProvider.defaultOptions()
    );
    const program = new anchor.Program(
        idl,
        programId,
        provider
    )
    return program;
};

export const initConfig = async (
    feePercent,
    referredPercent,
    authority,
    program,
) => {
    let result = { success: false, data: null, msg: "" };
    try {
        const config = pda([POP_TAG], program.programId);
        const treasury = pda([POP_TREASURY_TAG, config.toBuffer()], program.programId);
        const feeVault = pda([POP_FEE_VAULT_TAG, config.toBuffer()], program.programId);
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods.initConfig({
            feePercent,
            referredPercent
        }).accounts({
            authority,
            config,
            treasury,
            feeVault,
            ...defaults
        }).instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
}

export const updateConfig = async (
    feePercent,
    referredPercent,
    authority,
    program,
) => {
    let result = { success: false, data: null, msg: "" };

    try {
        const config = pda([POP_TAG], program.programId);
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods.updateConfig({
            feePercent,
            referredPercent
        }).accounts({
            authority,
            config,
            ...defaults
        }).instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
}

export const addRoom = async (
    roomName,
    balloonPrice,
    authority,
    program,
) => {
    if(roomName.length > ROOM_NAME_LEN) return {success: false, data: null, msg:"Invalid Parameter."}
    let result = { success: false, data: null, msg: "" };
    try {
        const config = pda([POP_TAG], program.programId);
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods.addRoom({
            roomName,
            balloonPrice
        }).accounts({
            authority,
            config,
            ...defaults
        }).instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
}

export const editRoom = async (
    roomName,
    balloonPrice,
    authority,
    program,
) => {
    if(roomName.length > ROOM_NAME_LEN) return {success: false, data: null, msg:"Invalid Parameter."}
    let result = { success: false, data: null, msg: "" };
    try {
        const config = pda([POP_TAG], program.programId);
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods.editRoom({
            roomName,
            balloonPrice
        }).accounts({
            authority,
            config,
            ...defaults
        }).instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
}

export const removeRoom = async (
    roomName,
    authority,
    program,
) => {
    if(roomName.length > ROOM_NAME_LEN) return {success: false, data: null, msg:"Invalid Parameter."}
    let result = { success: false, data: null, msg: "" };
    try {
        const config = pda([POP_TAG], program.programId);
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods.removeRoom({
            roomName,
        }).accounts({
            authority,
            config,
            ...defaults
        }).instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
}

export const addGame = async (
    gameId,
    roomId,
    balloonsCount,
    winnerRemainingBalloonCount,
    users,
    winner,
    authority,
    program,
) => {
    if(balloonsCount.length !== MAX_PLAYERS_PER_ROUND) return {success: false, data: null, msg:"Invalid Parameter."};
    if(users.length > MAX_BALLOONS_PER_PLAYER) return {success: false, data: null, msg:"Invalid Parameter."};
    let result = { success: false, data: null, msg: "" };
    try {
        const config = pda([POP_TAG], program.programId);
        const game = pda([POP_GAME_TAG, config.toBuffer(), gameId.toArrayLike(Buffer, 'le', 8)], program.programId);
        const treasury = pda([POP_TREASURY_TAG, config.toBuffer()], program.programId);
        const feeVault = pda([POP_FEE_VAULT_TAG, config.toBuffer()], program.programId);
        const remainingAccounts = [];
        users.map((u) => {
            remainingAccounts.push({
                pubkey: u,
                isSigner: false,
                isWritable: true,
            })
        });
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods.addGame({
            gameId,
            roomId,
            balloonsCount,
            winnerRemainingBalloonCount,
        }).accounts({
            authority,
            config,
            game,
            treasury,
            feeVault,
            winner,
            ...defaults
        }).remainingAccounts(remainingAccounts)
        .instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
}

export const addGamePlayer = async (
    gameId,
    playerWallet,
    authority,
    program,
) => {
    let result = { success: false, data: null, msg: "" };
    try {
        const config = pda([POP_TAG], program.programId);
        const game = pda([POP_GAME_TAG, config.toBuffer(), gameId.toArrayLike(Buffer, 'le', 8)], program.programId);
        const gamePlayer = pda([POP_GAME_PLAYER_TAG, game.toBuffer(), playerWallet.toBuffer()], program.programId);
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods.addGamePlayer({
            gameId,
        }).accounts({
            authority,
            config,
            playerWallet,
            game,
            gamePlayer,
            ...defaults
        }).instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
}

export const withdrawFee = async (
    authority,
    program,
) => {
    let result = { success: false, data: null, msg: "" };
    try {
        const config = pda([POP_TAG], program.programId);
        const feeVault = pda([POP_FEE_VAULT_TAG, config.toBuffer()], program.programId);
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods.withdrawFee().accounts({
            authority,
            config,
            feeVault,
            ...defaults
        }).instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
}

export const createUser = async (
    name,
    discord,
    twitter,
    authority,
    program,
    referrer = anchor.web3.SystemProgram.programId
) => {
    if(name.length > PLAYER_NAME_LEN) return {success: false, data: null, msg:"Invalid Parameter."}
    if(discord.length > DISCORD_URL_LEN) return {success: false, data: null, msg:"Invalid Parameter."}
    if(twitter.length > TWITTER_URL_LEN) return {success: false, data: null, msg:"Invalid Parameter."}
    let result = { success: false, data: null, msg: "" };
    try {
        const config = pda([POP_TAG], program.programId);
        const user = pda([POP_USER_TAG, authority.toBuffer()], program.programId);
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods.createUser({
            name,
            discord,
            twitter,
            referrer
        }).accounts({
            authority,
            config,
            user,
            ...defaults
        }).instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
}

export const editUser = async (
    name,
    discord,
    twitter,
    authority,
    program,
) => {
    if(name.length > PLAYER_NAME_LEN) return {success: false, data: null, msg:"Invalid Parameter."}
    if(discord.length > DISCORD_URL_LEN) return {success: false, data: null, msg:"Invalid Parameter."}
    if(twitter.length > TWITTER_URL_LEN) return {success: false, data: null, msg:"Invalid Parameter."}
    let result = { success: false, data: null, msg: "" };
    try {
        const config = pda([POP_TAG], program.programId);
        const user = pda([POP_USER_TAG, authority.toBuffer()], program.programId);
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods.editUser({
            name,
            discord,
            twitter
        }).accounts({
            authority,
            config,
            user,
            ...defaults
        }).instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
}

export const removeUser = async (
    name,
    authority,
    program,
) => {
    if(name.length > PLAYER_NAME_LEN) return {success: false, data: null, msg:"Invalid Parameter."}
    let result = { success: false, data: null, msg: "" };
    try {
        const config = pda([POP_TAG], program.programId);
        const user = pda([POP_USER_TAG, authority.toBuffer()], program.programId);
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods.removeUser({
            name,
        }).accounts({
            authority,
            config,
            user,
            ...defaults
        }).instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
}

export const deposit = async (
    name,
    amount,
    authority,
    program,
) => {
    if(name.length > PLAYER_NAME_LEN) return {success: false, data: null, msg:"Invalid Parameter."}
    let result = { success: false, data: null, msg: "" };
    try {
        const config = pda([POP_TAG], program.programId);
        const treasury = pda([POP_TREASURY_TAG, config.toBuffer()], program.programId);
        const user = pda([POP_USER_TAG, authority.toBuffer()], program.programId);
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods.deposit({
            name,
            amount,
        }).accounts({
            authority,
            config,
            user,
            treasury,
            ...defaults
        }).instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
}

export const withdraw = async (
    name,
    amount,
    authority,
    program,
) => {
    if(name.length > PLAYER_NAME_LEN) return {success: false, data: null, msg: "Invalid Parameter."}
    let result = { success: false, data: null, msg: "" };
    try {
        const config = pda([POP_TAG], program.programId);
        const treasury = pda([POP_TREASURY_TAG, config.toBuffer()], program.programId);
        const user = pda([POP_USER_TAG, authority.toBuffer()], program.programId);
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods.withdraw({
            name,
            amount,
        }).accounts({
            authority,
            config,
            user,
            treasury,
            ...defaults
        }).instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
}


// getter
export const getConfig = async (
    program,
) => {
    const config = pda([POP_TAG], program.programId);
    const configData = await program.account.config.fetchNullable(config);
    return configData;
}

export const parseConfig = (
    config
) => {
    return {
        authority: config.authority.toBase58(),
        rooms: config.rooms.map((r) => {return {roomName: r.roomName, balloonPrice: r.balloonPrice.toNumber() / anchor.web3.LAMPORTS_PER_SOL, color:r.color}}),
        treasury: config.treasury.toBase58(),
        balance: config.balance.toNumber() / anchor.web3.LAMPORTS_PER_SOL,
        feePercent: config.feePercent.toNumber() / PERCENT_DENOMINATOR * 100,
        referredPercent: config.referredPercent.toNumber() / PERCENT_DENOMINATOR * 100,

        createdAt: new Date(config.createdAt.toNumber() * 1000),
        updatedAt: new Date(config.updatedAt.toNumber() * 1000),
    }
}

export const getUser = async (
    user,
    program,
) => {
    const userData = await program.account.user.fetchNullable(user);
    return userData;
}

export const getUserByAuthority = async (
    authority,
    program,
) => {
    const user = pda([POP_USER_TAG, authority.toBuffer()], program.programId);
    const userData = await program.account.user.fetchNullable(user);
    return userData;
}

export const getUsers = async (
    users,
    program,
) => {
    const usersData = await program.account.user.fetchMultiple(users);
    return usersData;
}

export const getUsersByAuthority = async (
    authorities, // {authority, name: string}[],
    program,
) => {
    const users = authorities.map((u) => pda([POP_USER_TAG, u.toBuffer()], program.programId));
    const usersData = await program.account.user.fetchMultiple(users);
    return usersData;
}

export const getAllUsers = async (
    program
 ) => {
    const userData = await program.account.user.all();
    return userData;
}

export const parseUser = (user) => {
    return {
        authority: user.authority.toBase58(),
        referrer: user.referrer.toBase58(),
        balance: user.balance.toNumber(),
        solWagered: user.solWagered.toNumber(),
        balloonsBought: user.balloonsBought.toNumber(),
        wonGames: user.wonGames.toNumber(),
        solWon: user.solWon.toNumber(),
        name: user.name,
        discord: user.discord,
        twitter: user.twitter,
        
        createdAt: new Date(user.createdAt.toNumber() * 1000),
        updatedAt: new Date(user.updatedAt.toNumber() * 1000),
    }
}

export const getUserPaymentHistory = async (wallet, program) => {
    const config = pda([POP_TAG], program.programId);
    const treasury = pda([POP_TREASURY_TAG, config.toBuffer()], program.programId);
    console.log(treasury.toBase58())
    const  signatures = await program.provider.connection.getConfirmedSignaturesForAddress2(treasury);
    const txIds = signatures.map((s) => s.signature);
    const parsedTxInfos = await program.provider.connection.getParsedTransactions(txIds);
    const result = [];
    parsedTxInfos.map((tx) => {
        const solTransferTx = tx.meta.innerInstructions[0].instructions[0];
        if (solTransferTx.parsed.info.destination == treasury.toBase58() && solTransferTx.parsed.info.source == wallet.toBase58()) {
            result.push({
                type: "deposit",
                amount: solTransferTx.parsed.info.lamports,
                createdAt: tx.blockTime * 1000,
            })
        } else if (solTransferTx.parsed.info.source == treasury.toBase58() && solTransferTx.parsed.info.destination == wallet.toBase58()) {
            result.push({
                type: "withdraw",
                amount: solTransferTx.parsed.info.lamports,
                createdAt: tx.blockTime * 1000,
            })
        }
    })
    return result;
}

export const getGame = async (
    game,
    program,
) => {
    const gameData = await program.account.game.fetchNullable(game);
    return gameData;
}

export const getGames = async (
    games,
    program,
) => {
    const gamesData = await program.account.game.fetchMultiple(games);
    return gamesData;
}

export const getGameByGameId = async (
    gameId,
    program,
) => {
    const config = pda([POP_TAG], program.programId);
    const game = pda([POP_GAME_TAG, config.toBuffer(), gameId.toArrayLike(Buffer, 'le', 8)], program.programId);
    const gameData = await program.account.game.fetchNullable(game);
    return gameData;
}

export const getGamesByGameId = async (
    gameIds,
    program,
) => {
    const config = pda([POP_TAG], program.programId);
    const games = gameIds.map((g) => pda([POP_GAME_TAG, config.toBuffer(), g.toArrayLike(Buffer, 'le', 8)], program.programId));
    const gamesData = await program.account.game.fetchMultiple(games);
    return gamesData;
}

export const getAllGames = async (
    program,
) => {
    const allGames = await program.account.game.all();
    return allGames;
}

export const parseGame = (
    game,
) => {
    return {
        gameId: game.gameId.toNumber(),
        roomId: game.roomId,
        roomName: game.roomName,
        balloonPrice: game.balloonPrice.toNumber() / anchor.web3.LAMPORTS_PER_SOL,
        players: game.players.map((p) => {return {authority: p.authority.toBase58(), name: p.name, balloonsCount: p.balloonsCount}}),
        winner: game.winner.toBase58(),
        winnerBalloonsRemain: game.winnerBalloonsRemain,
        createdAt: new Date(game.createdAt * 1000),
    }
}

export const getAllGamePlayers = async (
    program,
) => {
    const gamePlayerData = await program.account.gamePlayer.all();
    return gamePlayerData;
}

export const getGamePlayer = async (
    gamePlayer,
    program,
) => {
    const gamePlayerData = await program.account.gamePlayer.fetchNullable(gamePlayer);
    return gamePlayerData;
}

export const getGamePlayers = async (
    gamePlayers,
    program,
) => {
    const gamePlayersData = await program.account.gamePlayer.fetchMultiple(gamePlayers);
    return gamePlayersData;
}

export const getGamePlayerByGameIdAndAuthority = async (
    gameId,
    authority,
    program,
) => {
    const config = pda([POP_TAG], program.programId);
    const game = pda([POP_GAME_TAG, config.toBuffer(), gameId.toArrayLike(Buffer, 'le', 8)], program.programId);
    const gamePlayer = pda([POP_GAME_PLAYER_TAG, game.toBuffer(), authority.toBuffer()], program.programId);
    const gamePlayerData = await program.account.gamePlayer.fetchNullable(gamePlayer);
    return gamePlayerData;
}

export const getGamePlayersByGameIdAndAuthority = async (
    data, //: {gameId, authority: anchor.web3.PublicKey}[],
    program,
) => {
    const gamePlayers = data.map((d) => {
        const config = pda([POP_TAG], program.programId);
        const game = pda([POP_GAME_TAG, config.toBuffer(), d.gameId.toArrayLike(Buffer, 'le', 8)], program.programId);
        const gamePlayer = pda([POP_GAME_PLAYER_TAG, game.toBuffer(), d.authority.toBuffer()], program.programId);
        return gamePlayer;
    });

    const gamePlayersData = await program.account.gamePlayer.fetchMultiple(gamePlayers);
    return gamePlayers;
}

export const getGamePlayersFilter = async (
    authority,
    gameId,
    roomId,
    program,
) => {
    const gamePlayer = "gamePlayer";
    const discriminator = anchor.BorshAccountsCoder.accountDiscriminator(gamePlayer);
    const filters = [];
    if (authority) {
        filters.push({
            memcmp: {
                offset: discriminator.length + 1,
                bytes: authority.toBase58(),
            }
        });
    }
    if (gameId) {
        filters.push({
            memcmp: {
                offset: discriminator.length + 1 + 32,
                bytes: bs58.encode(gameId.toArrayLike(Buffer, 'le', 8)),
            }
        });
    }

    if (roomId) {
        filters.push({
            memcmp: {
                offset: discriminator.length + 1 + 32 + 8,
                bytes: bs58.encode([roomId]),
            }
        });
    }
    const gamePlayersData = await program.account.gamePlayer.all(filters);
    return gamePlayersData;
}

export const parseGamePlayer = (
    gamePlayer,
) => {
    return {
        authority: gamePlayer.authority.toBase58(),
        gameId: gamePlayer.gameId.toNumber(),
        roomid: gamePlayer.roomId,
        balloonsCount: gamePlayer.balloonsCount,
        balloonsRemain: gamePlayer.balloonsRemain,
        profit: gamePlayer.profit.toNumber() / anchor.web3.LAMPORTS_PER_SOL,
        lost: gamePlayer.lost.toNumber() / anchor.web3.LAMPORTS_PER_SOL,
        createdAt: new Date(gamePlayer.createdAt.toNumber() * 1000),
    }
}

// utils
export const pda = (
    seeds, //: (Buffer | Uint8Array)[],
    programId,
) => {
    const [pdaKey] = anchor.web3.PublicKey.findProgramAddressSync(
        seeds,
        programId
    );
    return pdaKey;
}

export async function safeAirdrop(connection, destination, amount = 100000000) {
    while (await connection.getBalance(destination) < amount) {
        try {
            // Request Airdrop for user
            await connection.confirmTransaction(
                await connection.requestAirdrop(destination, amount),
                "confirmed"
            );
        } catch {
        }
    };
}
export async function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export const sendAndConfirmTransaction = async (
    transaction,
    signers, //: anchor.web3.Keypair[] = [],
    connection,
    opts = { preflightCommitment: 'confirmed', skipPreflight: true },
) => {
    transaction.recentBlockhash = (await connection.getRecentBlockhash()).blockhash
    if (signers.length > 0) {
        transaction.feePayer = signers[0].publicKey;
        transaction.partialSign(...signers);
    }
    const txHash = await connection.sendRawTransaction(
        transaction.serialize(),
        opts
    );
    // console.log('txHash', txHash);
    const result = await connection.confirmTransaction(
        txHash,
        opts.preflightCommitment
    );
    if (result.value.err) console.log(result.value.err);
    return {txHash: txHash, success: result.value.err == null ? true : false};
}

export const signAndSendTransaction = async (
    transaction,
    connection,
    wallet,
) => {
    transaction.recentBlockhash = (
        await connection.getRecentBlockhash()
    ).blockhash;
    transaction.feePayer = wallet.publicKey
    const signedTx = await wallet.signTransaction(transaction);
    const txid = await connection.sendRawTransaction(
        signedTx.serialize(),
        { skipPreflight: true }
    );
    const result = await connection.confirmTransaction(txid, 'confirmed');
    return {txHash: txid, success: result.value.err == null ? true : false};
}

