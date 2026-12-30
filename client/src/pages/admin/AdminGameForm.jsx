import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  AdminButton,
  Field,
  Section,
  Toggle,
  inputClass,
  textareaClass,
} from "../../components/admin/AdminUi";
import PageContainer from "../../components/common/PageContainer";
import {
  createGame,
  getGameForEdit,
  updateGame,
} from "../../services/gameApi";
import { makeCover } from "../../utils/coverFallback";
import {
  AGE_RATING_PRESETS,
  GENRES,
  PLATFORMS,
  REQUIREMENT_FIELDS,
  TIER_POINTS,
  emptyAboutSection,
  emptyAchievement,
  emptyAddOn,
  emptyEdition,
  emptyForm,
  fromGame,
  slugify,
  toPayload,
  validateForm,
} from "./gameFormModel";

const FLAGS = [
  ["featured", "Featured", "Shown in the home page hero."],
  ["trending", "Trending", "Listed on the Trending page and row."],
  ["newRelease", "New release", "Shows a NEW badge and the New Releases page."],
  ["dealOfTheWeek", "Deal of the week", "Highlighted in Deals of the Week."],
  ["spotlight", "Spotlight", "One of the three large spotlight cards."],
  ["firstRun", "First Run", "Shows the First Run badge."],
  ["comingSoon", "Coming soon", "Not buyable yet. Shows Coming Soon and a wishlist button."],
  ["freeNow", "Free this week", "Appears in the Free Games panel."],
];

function CardPreview({ form }) {
  const price = Number(form.price) || 0;
  const original = Number(form.originalPrice) || 0;
  const discount = original > price && original > 0 ? Math.round((1 - price / original) * 100) : 0;

  const portrait = form.portraitImage.trim() || form.image.trim() || makeCover(form.title || "New Game");
  const wide =
    form.trailerThumbnail.trim() ||
    form.image.trim() ||
    makeCover(form.title || "New Game", { wide: true });

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 !text-[12px] font-bold uppercase tracking-[0.14em] text-slate-500">
          Game card
        </p>

        <div className="w-[190px]">
          <div className="aspect-[3/4] overflow-hidden rounded-xl bg-gz-surface ring-1 ring-white/[0.08]">
            <img src={portrait} alt="" className="h-full w-full object-cover object-[center_30%]" />
          </div>

          <p className="mt-3 !text-[11px] text-slate-400">{form.contentType}</p>
          <p className="mt-1 line-clamp-2 !text-[14px] font-bold leading-5 text-white">
            {form.title || "Game title"}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            {form.comingSoon ? (
              <span className="!text-[13px] text-slate-400">Coming Soon</span>
            ) : (
              <>
                {discount > 0 && (
                  <span className="rounded-md bg-brand-600 px-1.5 py-0.5 !text-[11px] font-extrabold text-white">
                    -{discount}%
                  </span>
                )}
                {discount > 0 && (
                  <span className="!text-[12px] text-slate-500 line-through">
                    ₹{original.toLocaleString("en-IN")}
                  </span>
                )}
                <span className="!text-[14px] font-bold text-white">
                  {price > 0 ? `₹${price.toLocaleString("en-IN")}` : "Free"}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div>
        <p className="mb-2 !text-[12px] font-bold uppercase tracking-[0.14em] text-slate-500">
          Wide image
        </p>
        <img src={wide} alt="" className="aspect-video w-full rounded-xl object-cover ring-1 ring-white/[0.08]" />
      </div>
    </div>
  );
}

function AdminGameForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (!isEdit) return undefined;

    let cancelled = false;

    const load = async () => {
      try {
        const data = await getGameForEdit(id);

        if (!cancelled) setForm(fromGame(data.game));
      } catch (error) {
        if (!cancelled) setLoadError(error.message || "Couldn't load this game.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  const set = (field) => (value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const setTitle = (value) => {
    setForm((current) => ({
      ...current,
      title: value,
      // keep the slug in step with the title until the admin edits the slug
      slug: current.slugTouched ? current.slug : slugify(value),
    }));
    setErrors((current) => ({ ...current, title: "" }));
  };

  const setSlug = (value) => {
    setForm((current) => ({ ...current, slug: slugify(value), slugTouched: true }));
  };

  const togglePlatform = (platform) => {
    setForm((current) => {
      const has = current.platforms.includes(platform);

      return {
        ...current,
        platforms: has
          ? current.platforms.filter((item) => item !== platform)
          : [...current.platforms, platform],
      };
    });
    setErrors((current) => ({ ...current, platforms: "" }));
  };

  const setRequirement = (tier, key, value) => {
    setForm((current) => ({
      ...current,
      [tier]: { ...current[tier], [key]: value },
    }));
  };

  const updateListItem = (listName, index, patch) => {
    setForm((current) => ({
      ...current,
      [listName]: current[listName].map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item
      ),
    }));
  };

  const removeListItem = (listName, index) => {
    setForm((current) => ({
      ...current,
      [listName]: current[listName].filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const addListItem = (listName, item) => {
    setForm((current) => ({ ...current, [listName]: [...current[listName], item] }));
  };

  const errorMessages = useMemo(
    () => Object.values(errors).filter(Boolean),
    [errors]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");

    const found = validateForm(form);

    setErrors(found);

    if (Object.keys(found).length > 0) {
      toast.error("Please fix the highlighted fields.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    try {
      setSaving(true);

      const payload = toPayload(form);

      if (isEdit) await updateGame(id, payload);
      else await createGame(payload);

      toast.success(isEdit ? "Game updated" : "Game added to the store");
      navigate("/admin");
    } catch (error) {
      const details = (error.details || [])
        .map((item) => `${item.field}: ${item.message}`)
        .join(" · ");

      setServerError(
        error.status === 403
          ? "Your account isn't an admin, so the server refused this."
          : [error.message, details].filter(Boolean).join(" — ")
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageContainer className="py-10">
        <div className="h-64 animate-pulse rounded-2xl bg-white/[0.04]" />
      </PageContainer>
    );
  }

  if (loadError) {
    return (
      <PageContainer className="py-16 text-center">
        <p className="!text-[16px] font-semibold text-white">{loadError}</p>
        <Link to="/admin" className="mt-5 inline-block !text-[14px] font-semibold !text-brand-400 hover:underline">
          Back to games
        </Link>
      </PageContainer>
    );
  }

  return (
    <div className="pb-24">
      <form onSubmit={handleSubmit} noValidate>
        <PageContainer className="pt-8">
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 !text-[13px] font-semibold !text-slate-400 transition-colors hover:!text-white"
          >
            <ArrowLeft className="size-4" />
            All games
          </Link>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="!text-[12px] font-bold uppercase tracking-[0.22em] text-brand-400">
                Admin
              </p>
              <h1 className="gz-display mt-1 text-3xl font-black text-white sm:text-4xl">
                {isEdit ? "Edit game" : "Add new game"}
              </h1>
            </div>

            <AdminButton type="submit" disabled={saving}>
              <Save className="size-4" />
              {saving ? "Saving..." : isEdit ? "Save changes" : "Add game"}
            </AdminButton>
          </div>

          {(serverError || errorMessages.length > 0) && (
            <div role="alert" className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 !text-[13px] leading-6 text-red-200">
              {serverError && <p className="font-semibold">{serverError}</p>}
              {errorMessages.length > 0 && (
                <ul className="list-inside list-disc">
                  {errorMessages.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0 space-y-6">
              {/* Basics */}
              <Section title="Basics" description="What the game is called and how it is described.">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Title" required error={errors.title} className="sm:col-span-2">
                    <input className={inputClass} value={form.title} onChange={(e) => setTitle(e.target.value)} placeholder="Hogwarts Legacy" />
                  </Field>

                  <Field label="Slug" error={errors.slug} hint="Used in the game's web address. Built from the title automatically.">
                    <input className={inputClass} value={form.slug} onChange={(e) => setSlug(e.target.value)} placeholder="hogwarts-legacy" />
                  </Field>

                  <Field label="Subtitle" hint="Short tagline, e.g. SURVIVAL HORROR">
                    <input className={inputClass} value={form.subtitle} onChange={(e) => set("subtitle")(e.target.value)} />
                  </Field>

                  <Field label="Genre" required error={errors.genre}>
                    <input className={inputClass} list="genre-list" value={form.genre} onChange={(e) => set("genre")(e.target.value)} placeholder="Action RPG" />
                    <datalist id="genre-list">
                      {GENRES.map((genre) => (
                        <option key={genre} value={genre} />
                      ))}
                    </datalist>
                  </Field>

                  <Field label="Type">
                    <select className={inputClass} value={form.contentType} onChange={(e) => set("contentType")(e.target.value)}>
                      <option>Base Game</option>
                      <option>Edition</option>
                      <option>Add-On</option>
                      <option>Demo</option>
                      <option>App</option>
                    </select>
                  </Field>

                  <Field label="Description" required error={errors.description} className="sm:col-span-2">
                    <textarea className={textareaClass} rows={5} value={form.description} onChange={(e) => set("description")(e.target.value)} />
                  </Field>

                  <Field label="Developer">
                    <input className={inputClass} value={form.developer} onChange={(e) => set("developer")(e.target.value)} />
                  </Field>

                  <Field label="Publisher">
                    <input className={inputClass} value={form.publisher} onChange={(e) => set("publisher")(e.target.value)} />
                  </Field>

                  <Field label="Release date">
                    <input type="date" className={inputClass} value={form.releaseDate} onChange={(e) => set("releaseDate")(e.target.value)} />
                  </Field>

                  <Field label="Features" hint="Separate with commas: Single Player, Controller Support">
                    <input className={inputClass} value={form.features} onChange={(e) => set("features")(e.target.value)} />
                  </Field>

                  <div className="sm:col-span-2">
                    <p className="mb-2 !text-[13px] font-semibold text-slate-200">
                      Platforms <span className="text-brand-400">*</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {PLATFORMS.map((platform) => {
                        const active = form.platforms.includes(platform);

                        return (
                          <button
                            key={platform}
                            type="button"
                            onClick={() => togglePlatform(platform)}
                            aria-pressed={active}
                            className={[
                              "rounded-full px-4 py-2 !text-[13px] font-semibold transition-colors",
                              active ? "bg-white text-black" : "bg-white/[0.08] text-slate-200 hover:bg-white/[0.14]",
                            ].join(" ")}
                          >
                            {platform}
                          </button>
                        );
                      })}
                    </div>
                    {errors.platforms && <p className="mt-1.5 !text-[12px] text-red-400">{errors.platforms}</p>}
                  </div>
                </div>
              </Section>

              {/* Pricing */}
              <Section title="Pricing & rating" description="Leave the original price empty if there is no discount. The discount is worked out for you.">
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  <Field label="Price (₹)" required error={errors.price} hint="0 = free">
                    <input type="number" min="0" step="any" className={inputClass} value={form.price} onChange={(e) => set("price")(e.target.value)} />
                  </Field>
                  <Field label="Original price (₹)" error={errors.originalPrice}>
                    <input type="number" min="0" step="any" className={inputClass} value={form.originalPrice} onChange={(e) => set("originalPrice")(e.target.value)} />
                  </Field>
                  <Field label="Rating (0-5)" error={errors.rating}>
                    <input type="number" min="0" max="5" step="0.1" className={inputClass} value={form.rating} onChange={(e) => set("rating")(e.target.value)} />
                  </Field>
                  <Field label="Reviews" hint="e.g. 18.4K">
                    <input className={inputClass} value={form.reviews} onChange={(e) => set("reviews")(e.target.value)} />
                  </Field>
                </div>
              </Section>

              {/* Artwork */}
              <Section title="Artwork & trailer" description="Paste image links. Leave any empty and the site draws a simple poster until you add one.">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Game card image" hint="Portrait 3:4, e.g. 1200×1600. This is the main card." className="sm:col-span-2">
                    <input className={inputClass} value={form.image} onChange={(e) => set("image")(e.target.value)} placeholder="https://..." />
                  </Field>
                  <Field label="Portrait image (optional)" hint="Used on cards instead of the card image.">
                    <input className={inputClass} value={form.portraitImage} onChange={(e) => set("portraitImage")(e.target.value)} />
                  </Field>
                  <Field label="Phone hero image (optional)" hint="Portrait, only for featured games on phones.">
                    <input className={inputClass} value={form.mobileImage} onChange={(e) => set("mobileImage")(e.target.value)} />
                  </Field>
                  <Field label="Wide image" hint="16:9. Used by Free Games, Deals and Spotlight.">
                    <input className={inputClass} value={form.trailerThumbnail} onChange={(e) => set("trailerThumbnail")(e.target.value)} />
                  </Field>
                  <Field label="Title logo (optional)" hint="Transparent PNG or WebP.">
                    <input className={inputClass} value={form.logoImage} onChange={(e) => set("logoImage")(e.target.value)} />
                  </Field>
                  <Field label="Trailer type">
                    <select className={inputClass} value={form.trailerType} onChange={(e) => set("trailerType")(e.target.value)}>
                      <option value="youtube">YouTube</option>
                      <option value="mp4">Video file (mp4)</option>
                    </select>
                  </Field>
                  <Field label="Trailer link">
                    <input className={inputClass} value={form.trailer} onChange={(e) => set("trailer")(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." />
                  </Field>
                  <Field label="Screenshots" hint="One image link per line." className="sm:col-span-2">
                    <textarea className={textareaClass} rows={5} value={form.screenshots} onChange={(e) => set("screenshots")(e.target.value)} />
                  </Field>
                </div>
              </Section>

              {/* Visibility */}
              <Section title="Where it appears" description="Turn these on to place the game in store sections.">
                <div className="grid gap-3 sm:grid-cols-2">
                  {FLAGS.map(([key, label, hint]) => (
                    <Toggle key={key} label={label} hint={hint} checked={form[key]} onChange={set(key)} />
                  ))}
                </div>

                {form.freeNow && (
                  <Field label="Free until" className="mt-5 max-w-xs" hint="When the free period ends.">
                    <input type="datetime-local" className={inputClass} value={form.freeUntil} onChange={(e) => set("freeUntil")(e.target.value)} />
                  </Field>
                )}
              </Section>

              {/* Download */}
              <Section title="Download info">
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  <Field label="Download size (GB)">
                    <input type="number" min="0" step="any" className={inputClass} value={form.downloadSize} onChange={(e) => set("downloadSize")(e.target.value)} />
                  </Field>
                  <Field label="Install size (GB)">
                    <input type="number" min="0" step="any" className={inputClass} value={form.installSize} onChange={(e) => set("installSize")(e.target.value)} />
                  </Field>
                  <Field label="Version">
                    <input className={inputClass} value={form.version} onChange={(e) => set("version")(e.target.value)} />
                  </Field>
                  <Field label="Download link">
                    <input className={inputClass} value={form.downloadUrl} onChange={(e) => set("downloadUrl")(e.target.value)} />
                  </Field>
                </div>
              </Section>

              {/* System requirements */}
              <Section title="System requirements" description="Shown under the trailer on the game page. Recommended is optional.">
                <div className="grid gap-8 lg:grid-cols-2">
                  {[
                    ["minimum", "Minimum"],
                    ["recommended", "Recommended"],
                  ].map(([tier, label]) => (
                    <div key={tier} className="space-y-4">
                      <h3 className="!text-[12px] font-extrabold uppercase tracking-[0.14em] text-brand-400">{label}</h3>
                      {REQUIREMENT_FIELDS.map((field) => (
                        <Field key={field.key} label={field.label}>
                          <input
                            className={inputClass}
                            value={form[tier][field.key]}
                            placeholder={field.placeholder}
                            onChange={(e) => setRequirement(tier, field.key, e.target.value)}
                          />
                        </Field>
                      ))}
                    </div>
                  ))}
                </div>
              </Section>

              {/* Demo */}
              <Section title="Demo" description="Shows a Demo Available section after the system requirements.">
                <Toggle
                  label="This game has a free demo"
                  checked={form.demo.available}
                  onChange={(value) => set("demo")({ ...form.demo, available: value })}
                />

                {form.demo.available && (
                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <Field label="Demo name">
                      <input className={inputClass} value={form.demo.name} onChange={(e) => set("demo")({ ...form.demo, name: e.target.value })} />
                    </Field>
                    <Field label="Demo download link" hint="Leave empty to send players to their Downloads page.">
                      <input className={inputClass} value={form.demo.url} onChange={(e) => set("demo")({ ...form.demo, url: e.target.value })} />
                    </Field>
                    <Field label="Description" className="sm:col-span-2">
                      <textarea className={textareaClass} rows={3} value={form.demo.description} onChange={(e) => set("demo")({ ...form.demo, description: e.target.value })} />
                    </Field>
                  </div>
                )}
              </Section>

              {/* Achievements */}
              <Section title="Achievements" description="Shown on the game page. Entries without a name are ignored.">
                <div className="space-y-4">
                  {form.achievements.map((item, index) => (
                    <div key={index} className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]">
                      <div className="grid gap-4 sm:grid-cols-4">
                        <Field label="Name" className="sm:col-span-2">
                          <input className={inputClass} value={item.name} onChange={(e) => updateListItem("achievements", index, { name: e.target.value })} />
                        </Field>
                        <Field label="Tier">
                          <select
                            className={inputClass}
                            value={item.tier}
                            onChange={(e) => updateListItem("achievements", index, { tier: e.target.value, points: TIER_POINTS[e.target.value] })}
                          >
                            <option value="bronze">Bronze</option>
                            <option value="silver">Silver</option>
                            <option value="gold">Gold</option>
                            <option value="platinum">Platinum</option>
                          </select>
                        </Field>
                        <Field label="XP">
                          <input type="number" min="0" className={inputClass} value={item.points} onChange={(e) => updateListItem("achievements", index, { points: e.target.value })} />
                        </Field>
                        <Field label="Description" className="sm:col-span-3">
                          <input className={inputClass} value={item.description} onChange={(e) => updateListItem("achievements", index, { description: e.target.value })} />
                        </Field>
                        <Field label="Unlocked by (%)">
                          <input type="number" min="0" max="100" step="any" className={inputClass} value={item.unlockRate} onChange={(e) => updateListItem("achievements", index, { unlockRate: e.target.value })} />
                        </Field>
                      </div>

                      <button type="button" onClick={() => removeListItem("achievements", index)} className="mt-3 inline-flex items-center gap-1.5 !text-[12px] font-semibold text-red-300 transition hover:text-red-200">
                        <Trash2 className="size-3.5" />
                        Remove
                      </button>
                    </div>
                  ))}

                  <AdminButton variant="outline" onClick={() => addListItem("achievements", emptyAchievement())}>
                    <Plus className="size-4" />
                    Add achievement
                  </AdminButton>
                </div>
              </Section>

              {/* Age Rating (PEGI) */}
              <Section
                title="Age rating (PEGI)"
                description="Below 18+ displays a white & black badge. 18+ displays a red & black PEGI 18 badge."
              >
                <div className="grid gap-5 sm:grid-cols-3">
                  <Field label="Age badge" hint="e.g. 7+, 12+, 16+, 18+">
                    <select
                      className={inputClass}
                      value={form.ageRating.code}
                      onChange={(e) => {
                        const code = e.target.value;
                        set("ageRating")({
                          ...form.ageRating,
                          code,
                          label: code
                            ? `PEGI ${code.replace(/\D/g, "")}`
                            : "",
                        });
                      }}
                    >
                      <option value="">Auto (from genre)</option>
                      {AGE_RATING_PRESETS.map((preset) => (
                        <option key={preset} value={preset}>
                          PEGI {preset.replace("+", "")} ({preset})
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Rating label" hint="e.g. PEGI 18">
                    <input
                      className={inputClass}
                      value={form.ageRating.label}
                      placeholder="PEGI 18"
                      onChange={(e) =>
                        set("ageRating")({ ...form.ageRating, label: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Content descriptors" hint="Comma-separated">
                    <input
                      className={inputClass}
                      value={form.ageRating.descriptors}
                      placeholder="Online, Bad Language, Violence"
                      onChange={(e) =>
                        set("ageRating")({
                          ...form.ageRating,
                          descriptors: e.target.value,
                        })
                      }
                    />
                  </Field>
                </div>
              </Section>

              {/* Included pack / legacy notice banner */}
              <Section
                title="Included pack / legacy notice"
                description="Optional blue-highlighted banner shown above the description (e.g. GTA V Enhanced also includes GTA V Legacy)."
              >
                <div className="grid gap-5">
                  <Field label="Banner heading">
                    <input
                      className={inputClass}
                      value={form.includedNotice.title}
                      placeholder="Grand Theft Auto V Enhanced (also includes Grand Theft Auto V Legacy)"
                      onChange={(e) =>
                        set("includedNotice")({
                          ...form.includedNotice,
                          title: e.target.value,
                        })
                      }
                    />
                  </Field>
                  <Field label="Banner details">
                    <textarea
                      className={textareaClass}
                      rows={3}
                      value={form.includedNotice.body}
                      placeholder="This purchase includes both versions for PC..."
                      onChange={(e) =>
                        set("includedNotice")({
                          ...form.includedNotice,
                          body: e.target.value,
                        })
                      }
                    />
                  </Field>
                </div>
              </Section>

              {/* About sections */}
              <Section
                title="About sections (expandable)"
                description="Optional heading + paragraph blocks shown inside the Show more / Show less description area."
              >
                <div className="space-y-4">
                  {form.aboutSections.map((item, index) => (
                    <div key={index} className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]">
                      <div className="grid gap-4">
                        <Field label="Heading">
                          <input
                            className={inputClass}
                            value={item.heading}
                            placeholder="Welcome to Los Santos"
                            onChange={(e) =>
                              updateListItem("aboutSections", index, { heading: e.target.value })
                            }
                          />
                        </Field>
                        <Field label="Paragraph">
                          <textarea
                            className={textareaClass}
                            rows={3}
                            value={item.body}
                            onChange={(e) =>
                              updateListItem("aboutSections", index, { body: e.target.value })
                            }
                          />
                        </Field>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeListItem("aboutSections", index)}
                        className="mt-3 inline-flex items-center gap-1.5 !text-[12px] font-semibold text-red-300 transition hover:text-red-200"
                      >
                        <Trash2 className="size-3.5" />
                        Remove
                      </button>
                    </div>
                  ))}

                  <AdminButton
                    variant="outline"
                    onClick={() => addListItem("aboutSections", emptyAboutSection())}
                  >
                    <Plus className="size-4" />
                    Add description section
                  </AdminButton>
                </div>
              </Section>

              {/* Editions */}
              <Section
                title="Editions"
                description="Manage Standard, Deluxe, Ultimate or Legacy editions with custom cover artwork."
              >
                <div className="space-y-4">
                  {form.editions.map((item, index) => (
                    <div key={index} className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]">
                      <div className="grid gap-4 sm:grid-cols-4">
                        <Field label="Edition name" className="sm:col-span-2">
                          <input
                            className={inputClass}
                            value={item.name}
                            placeholder="Deluxe Edition"
                            onChange={(e) =>
                              updateListItem("editions", index, { name: e.target.value })
                            }
                          />
                        </Field>
                        <Field label="Type">
                          <input
                            className={inputClass}
                            value={item.type}
                            placeholder="Edition"
                            onChange={(e) =>
                              updateListItem("editions", index, { type: e.target.value })
                            }
                          />
                        </Field>
                        <Field label="Price (₹)">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            className={inputClass}
                            value={item.price}
                            onChange={(e) =>
                              updateListItem("editions", index, { price: e.target.value })
                            }
                          />
                        </Field>
                        <Field label="Cover image URL" className="sm:col-span-3">
                          <input
                            className={inputClass}
                            value={item.image}
                            placeholder="https://..."
                            onChange={(e) =>
                              updateListItem("editions", index, { image: e.target.value })
                            }
                          />
                        </Field>
                        <Field label="Original price (₹)">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            className={inputClass}
                            value={item.originalPrice}
                            onChange={(e) =>
                              updateListItem("editions", index, { originalPrice: e.target.value })
                            }
                          />
                        </Field>
                        <Field label="Description" className="sm:col-span-4">
                          <textarea
                            className={textareaClass}
                            rows={2}
                            value={item.description}
                            onChange={(e) =>
                              updateListItem("editions", index, { description: e.target.value })
                            }
                          />
                        </Field>
                        <Field label="Included highlights (one per line)" className="sm:col-span-4">
                          <textarea
                            className={textareaClass}
                            rows={3}
                            value={item.highlights}
                            placeholder="Includes base game&#10;Bonus cosmetic pack"
                            onChange={(e) =>
                              updateListItem("editions", index, { highlights: e.target.value })
                            }
                          />
                        </Field>
                      </div>

                      {item.image && (
                        <img
                          src={item.image}
                          alt=""
                          className="mt-3 h-20 w-36 rounded-lg object-cover ring-1 ring-white/10"
                        />
                      )}

                      <div className="mt-3 flex items-center justify-between gap-4">
                        <label className="inline-flex cursor-pointer items-center gap-2 !text-[12px] font-semibold text-slate-300">
                          <input
                            type="checkbox"
                            checked={Boolean(item.isBaseGame)}
                            onChange={(e) =>
                              updateListItem("editions", index, { isBaseGame: e.target.checked })
                            }
                            className="size-4 accent-brand-500"
                          />
                          Base game edition
                        </label>

                        <button
                          type="button"
                          onClick={() => removeListItem("editions", index)}
                          className="inline-flex items-center gap-1.5 !text-[12px] font-semibold text-red-300 transition hover:text-red-200"
                        >
                          <Trash2 className="size-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}

                  <AdminButton
                    variant="outline"
                    onClick={() => addListItem("editions", emptyEdition())}
                  >
                    <Plus className="size-4" />
                    Add edition
                  </AdminButton>
                </div>
              </Section>

              {/* Add-ons */}
              <Section title="Add-ons" description="DLC, upgrades and extras shown on the game page.">
                <div className="space-y-4">
                  {form.addOns.map((item, index) => (
                    <div key={index} className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]">
                      <div className="grid gap-4 sm:grid-cols-4">
                        <Field label="Name" className="sm:col-span-2">
                          <input className={inputClass} value={item.name} onChange={(e) => updateListItem("addOns", index, { name: e.target.value })} />
                        </Field>
                        <Field label="Type">
                          <input className={inputClass} value={item.type} onChange={(e) => updateListItem("addOns", index, { type: e.target.value })} placeholder="DLC" />
                        </Field>
                        <Field label="Price (₹)">
                          <input type="number" min="0" step="any" className={inputClass} value={item.price} onChange={(e) => updateListItem("addOns", index, { price: e.target.value })} />
                        </Field>
                        <Field label="Cover image URL" className="sm:col-span-3">
                          <input className={inputClass} value={item.image} placeholder="https://..." onChange={(e) => updateListItem("addOns", index, { image: e.target.value })} />
                        </Field>
                        <Field label="Original price (₹)">
                          <input type="number" min="0" step="any" className={inputClass} value={item.originalPrice} onChange={(e) => updateListItem("addOns", index, { originalPrice: e.target.value })} />
                        </Field>
                        <Field label="Description" className="sm:col-span-4">
                          <input className={inputClass} value={item.description} onChange={(e) => updateListItem("addOns", index, { description: e.target.value })} />
                        </Field>
                      </div>

                      {item.image && (
                        <img
                          src={item.image}
                          alt=""
                          className="mt-3 size-16 rounded-lg object-cover ring-1 ring-white/10"
                        />
                      )}

                      <button type="button" onClick={() => removeListItem("addOns", index)} className="mt-3 inline-flex items-center gap-1.5 !text-[12px] font-semibold text-red-300 transition hover:text-red-200">
                        <Trash2 className="size-3.5" />
                        Remove
                      </button>
                    </div>
                  ))}

                  <AdminButton variant="outline" onClick={() => addListItem("addOns", emptyAddOn())}>
                    <Plus className="size-4" />
                    Add add-on
                  </AdminButton>
                </div>
              </Section>

              <div className="flex flex-wrap items-center gap-3">
                <AdminButton type="submit" disabled={saving}>
                  <Save className="size-4" />
                  {saving ? "Saving..." : isEdit ? "Save changes" : "Add game"}
                </AdminButton>

                <Link to="/admin" className="inline-flex h-11 items-center rounded-lg px-5 !text-[13px] font-bold !text-slate-300 transition hover:bg-white/[0.08]">
                  Cancel
                </Link>
              </div>
            </div>

            {/* Live preview */}
            <aside className="hidden xl:block">
              <div className="sticky top-24 rounded-2xl bg-gz-card p-5 ring-1 ring-white/[0.06]">
                <CardPreview form={form} />
              </div>
            </aside>
          </div>
        </PageContainer>
      </form>
    </div>
  );
}

export default AdminGameForm;
