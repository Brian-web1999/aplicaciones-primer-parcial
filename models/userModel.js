import { ObjectId } from "mongodb";
import { connectDB } from "../DB/mongoDB.js";
import { ArtModel } from "./artModel.js";

export class UserModel {
    static async getAll({ filtros }) {
        const db = await connectDB();
        let filtrosArmados = {};

        if (filtros.username) {
            filtrosArmados = {
                $text: {
                    $search: filtros.username,
                    $caseSensitive: false,
                    $diacriticSensitive: false
                }
            };
        }

        return db.collection("users").find(filtrosArmados).toArray();
    }

    static async getByID({ id }) {
        const db = await connectDB();
        return db.collection("users").findOne({ _id: new ObjectId(id) });
    }

    static async create({ newUser }) {
    const db = await connectDB();
    const artsArray = Array.isArray(newUser.arts) ? newUser.arts : [];

    const artsPromises = artsArray.map(artId => ArtModel.getByID({ id: artId }));
    const arts = await Promise.all(artsPromises);

    const createdUser = {
        username: newUser.username,
        image: newUser.image || "https://picsum.photos/200/200",
        description: newUser.description || "Sin descripcion",
        arts: arts
            .filter(a => a)
            .map(a => ({
                _id: a._id,
                name: a.name,
                description: a.description,
                link: a.link,
                img: a.img,
                section: a.section
            }))
    };

    const user = await db.collection("users").insertOne(createdUser);
    createdUser._id = user.insertedId;
    return createdUser;
    }

    static async delete({ id }) {
        const db = await connectDB();
        try {
            await db.collection("users").deleteOne({ _id: new ObjectId(id) });
            return id;
        } catch (error) {
            return { message: "Ocurrio un error al intentar eliminar el documento", error };
        }
    }

    static async update({ id, datos }) {
        const db = await connectDB();
        try {
            const datosactuales = await this.getByID({ id: id });
            console.log("userModel", datos.arts);

            const artsPromises = datos.arts.map(artId => ArtModel.getByID({ id: artId }));
            const arts = await Promise.all(artsPromises);

            const nuevosdatos = {
                username: datos.username ?? datosactuales.username,
                image: datos.image ? datos.image : datosactuales.image,
                description: datos.description ?? datosactuales.description,
                arts:
                    arts
                        .map(art => {
                            if (art) {
                                return {
                                    _id: art._id,
                                    name: art.name,
                                    description: art.description,
                                    link: art.link,
                                    img: art.img,
                                    section: art.section
                                };
                            } else {
                                return null;
                            }
                        })
                        .filter(art => art !== null) || datosactuales.arts
            };

            await db.collection("users").updateOne({ _id: new ObjectId(id) }, { $set: nuevosdatos });
            return id;
        } catch (error) {
            return { message: "Ocurrió un error al intentar actualizar el documento", error };
        }
    }
}
